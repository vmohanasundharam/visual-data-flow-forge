import { useState } from 'react';
import { Tag, Field, GlobalVariable } from '@/types/flow';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Plus, Trash2, ChevronDown, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Condition {
  id: string;
  source: string;
  operator: string;
  value: string;
  sourceType: 'field' | 'tag' | 'variable';
}

export interface ExpressionNode {
  id: string;
  type: 'if' | 'elseif' | 'else';
  condition?: Condition;
  returnValue?: string;
  children?: ExpressionNode[];
}

interface ExpressionBuilderProps {
  expression: ExpressionNode[];
  onChange: (expression: ExpressionNode[]) => void;
  tags: Tag[];
  fields: Field[];
  variables: GlobalVariable[];
}

const stringOperators = [
  { value: '=', label: 'equals' },
  { value: '!=', label: 'not equals' },
  { value: 'contains', label: 'contains' },
  { value: 'is', label: 'is' },
  { value: "isn't", label: "isn't" },
];

const numberOperators = [
  { value: '=', label: 'equals' },
  { value: '!=', label: 'not equals' },
  { value: '<', label: 'less than' },
  { value: '>', label: 'greater than' },
  { value: '<=', label: 'less than or equal' },
  { value: '>=', label: 'greater than or equal' },
  { value: 'empty', label: 'empty' },
  { value: 'not empty', label: 'not empty' },
];

export function ExpressionBuilder({ expression, onChange, tags, fields, variables }: ExpressionBuilderProps) {
  const [collapsedNodes, setCollapsedNodes] = useState<Set<string>>(new Set());

  const getSourceOptions = (sourceType: string) => {
    switch (sourceType) {
      case 'tag':
        return tags.filter(item => ['number', 'string'].includes(item.type));
      case 'field':
        return fields.filter(item => ['number', 'string'].includes(item.type));
      case 'variable':
        return variables.filter(item => ['number', 'string'].includes(item.type));
      default:
        return [];
    }
  };

  const getSelectedSourceType = (condition: Condition) => {
    const sources = getSourceOptions(condition.sourceType);
    const selectedSource = sources.find(s => s.id === condition.source);
    return selectedSource?.type || 'string';
  };

  const getOperators = (condition: Condition) => {
    const sourceType = getSelectedSourceType(condition);
    return sourceType === 'number' ? numberOperators : stringOperators;
  };

  const createNewCondition = (): Condition => ({
    id: Date.now().toString(),
    source: '',
    operator: '=',
    value: '',
    sourceType: 'field'
  });

  const createNewNode = (type: 'if' | 'elseif' | 'else'): ExpressionNode => ({
    id: `node_${Date.now()}`,
    type,
    condition: type !== 'else' ? createNewCondition() : undefined,
    returnValue: '',
    children: []
  });

  const updateNodeInTree = (nodes: ExpressionNode[], nodeId: string, updater: (node: ExpressionNode) => ExpressionNode): ExpressionNode[] => {
    return nodes.map(node => {
      if (node.id === nodeId) {
        return updater(node);
      }
      if (node.children && node.children.length > 0) {
        return { ...node, children: updateNodeInTree(node.children, nodeId, updater) };
      }
      return node;
    });
  };

  const deleteNodeFromTree = (nodes: ExpressionNode[], nodeId: string): ExpressionNode[] => {
    return nodes.filter(node => node.id !== nodeId).map(node => {
      if (node.children && node.children.length > 0) {
        return { ...node, children: deleteNodeFromTree(node.children, nodeId) };
      }
      return node;
    });
  };

  const sortChildren = (children: ExpressionNode[]): ExpressionNode[] => {
    return [...children].sort((a, b) => {
      const order = { 'if': 0, 'elseif': 1, 'else': 2 };
      return order[a.type] - order[b.type];
    });
  };

  const canAddNestedIf = (node: ExpressionNode): boolean => {
    return !node.children?.some(child => child.type === 'if');
  };

  const canAddElseIf = (node: ExpressionNode): boolean => {
    return node.type !== 'else';
  };

  const canAddElse = (node: ExpressionNode): boolean => {
    return !node.children?.some(child => child.type === 'else');
  };

  const addNode = (parentId: string | null, type: 'if' | 'elseif' | 'else') => {
    const newNode = createNewNode(type);
    
    if (parentId === null) {
      onChange([...expression, newNode]);
    } else {
      const updated = updateNodeInTree(expression, parentId, (node) => ({
        ...node,
        children: sortChildren([...(node.children || []), newNode])
      }));
      onChange(updated);
    }
  };

  const updateCondition = (nodeId: string, field: keyof Condition, value: string) => {
    const updated = updateNodeInTree(expression, nodeId, (node) => {
      if (!node.condition) return node;
      
      const updatedCondition = { ...node.condition, [field]: value };
      if (field === 'sourceType') {
        updatedCondition.source = '';
        updatedCondition.operator = '=';
      }
      
      return { ...node, condition: updatedCondition };
    });
    onChange(updated);
  };

  const updateReturnValue = (nodeId: string, value: string) => {
    const updated = updateNodeInTree(expression, nodeId, (node) => ({
      ...node,
      returnValue: value
    }));
    onChange(updated);
  };

  const deleteNode = (nodeId: string) => {
    onChange(deleteNodeFromTree(expression, nodeId));
  };

  const toggleCollapse = (nodeId: string) => {
    setCollapsedNodes(prev => {
      const newSet = new Set(prev);
      if (newSet.has(nodeId)) {
        newSet.delete(nodeId);
      } else {
        newSet.add(nodeId);
      }
      return newSet;
    });
  };

  const renderNode = (node: ExpressionNode, level: number = 0, isLast: boolean = false) => {
    const isCollapsed = collapsedNodes.has(node.id);
    const hasChildren = node.children && node.children.length > 0;

    return (
      <div key={node.id} className={cn("relative", level > 0 && "ml-6")}>
        {/* Connector line for nested nodes */}
        {level > 0 && (
          <div className="absolute left-0 top-0 bottom-0 w-px bg-border -ml-3" />
        )}
        
        <div className={cn(
          "border rounded-lg p-3 mb-2 bg-card",
          level > 0 && "border-l-2 border-l-primary"
        )}>
          <div className="flex items-center gap-2 mb-2">
            {hasChildren && (
              <Button
                size="sm"
                variant="ghost"
                onClick={() => toggleCollapse(node.id)}
                className="h-6 w-6 p-0"
              >
                {isCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </Button>
            )}
            
            <Badge variant={node.type === 'if' ? 'default' : node.type === 'elseif' ? 'secondary' : 'outline'}>
              {node.type.toUpperCase()}
            </Badge>

            <div className="flex-1" />

            <Button
              size="sm"
              variant="ghost"
              onClick={() => deleteNode(node.id)}
              className="h-6 w-6 p-0 text-destructive hover:bg-destructive/10"
            >
              <Trash2 className="h-3 w-3" />
            </Button>
          </div>

          {/* Condition inputs for if and elseif */}
          {node.condition && (
            <div className="flex items-center gap-2 flex-wrap">
              <Select 
                value={node.condition.sourceType} 
                onValueChange={(value) => updateCondition(node.id, 'sourceType', value)}
              >
                <SelectTrigger className="w-24 h-8 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-background border z-50">
                  <SelectItem value="field">Field</SelectItem>
                  <SelectItem value="tag">Tag</SelectItem>
                  <SelectItem value="variable">Variable</SelectItem>
                </SelectContent>
              </Select>

              <Select 
                value={node.condition.source} 
                onValueChange={(value) => updateCondition(node.id, 'source', value)}
              >
                <SelectTrigger className="flex-1 min-w-[150px] h-8 text-xs">
                  <SelectValue placeholder="Select source" />
                </SelectTrigger>
                <SelectContent className="bg-background border z-50">
                  {getSourceOptions(node.condition.sourceType).length === 0 ? (
                    <div className="px-2 py-1 text-xs text-muted-foreground">
                      No {node.condition.sourceType}s available
                    </div>
                  ) : (
                    getSourceOptions(node.condition.sourceType).map(option => (
                      <SelectItem key={option.id} value={option.id}>
                        {option.name} ({option.type})
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>

              <Select 
                value={node.condition.operator} 
                onValueChange={(value) => updateCondition(node.id, 'operator', value)}
              >
                <SelectTrigger className="w-32 h-8 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-background border z-50">
                  {getOperators(node.condition).map(op => (
                    <SelectItem key={op.value} value={op.value}>{op.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Input
                placeholder="Value"
                value={node.condition.value}
                onChange={(e) => updateCondition(node.id, 'value', e.target.value)}
                className="flex-1 min-w-[100px] h-8 text-xs"
              />
            </div>
          )}

          {/* Return Value */}
          <div className="flex items-center gap-2 mt-2">
            <span className="text-xs text-muted-foreground whitespace-nowrap">Return:</span>
            <Input
              placeholder="Enter return value (string)"
              value={node.returnValue || ''}
              onChange={(e) => updateReturnValue(node.id, e.target.value)}
              className="flex-1 h-8 text-xs"
            />
          </div>

          {/* Action buttons */}
          <div className="flex gap-1 mt-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => addNode(node.id, 'if')}
              disabled={!canAddNestedIf(node)}
              className="h-7 text-xs"
            >
              <Plus className="w-3 h-3 mr-1" />
              Nested If
            </Button>
            
            {(node.type === 'if') && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => addNode(node.id, 'elseif')}
                disabled={!canAddElseIf(node)}
                className="h-7 text-xs"
              >
                <Plus className="w-3 h-3 mr-1" />
                Else If
              </Button>
            )}
            
            <Button
              size="sm"
              variant="outline"
              onClick={() => addNode(node.id, 'else')}
              disabled={!canAddElse(node)}
              className="h-7 text-xs"
            >
              <Plus className="w-3 h-3 mr-1" />
              Else
            </Button>
          </div>

          {/* Render children */}
          {!isCollapsed && hasChildren && (
            <div className="mt-3 pl-3 border-l-2 border-dashed border-border">
              {node.children!.map((child, index) => 
                renderNode(child, level + 1, index === node.children!.length - 1)
              )}
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-2">
      {expression.length === 0 && (
        <div className="text-center py-8 text-muted-foreground">
          <p className="mb-4">No conditions defined yet</p>
          <Button onClick={() => addNode(null, 'if')}>
            <Plus className="w-4 h-4 mr-2" />
            Add First Condition
          </Button>
        </div>
      )}
      
      {expression.map((node, index) => 
        renderNode(node, 0, index === expression.length - 1)
      )}

      {expression.length > 0 && (
        <Button 
          variant="outline" 
          onClick={() => addNode(null, 'if')}
          className="w-full"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Condition Block
        </Button>
      )}
    </div>
  );
}
