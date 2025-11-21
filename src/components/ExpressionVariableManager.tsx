import { useState } from 'react';
import { Tag, Field, GlobalVariable } from '@/types/flow';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Trash2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export interface ExpressionVariable {
  id: string;
  alias: string;
  sourceType: 'field' | 'tag' | 'variable';
  sourceId: string;
}

interface ExpressionVariableManagerProps {
  variables: ExpressionVariable[];
  onChange: (variables: ExpressionVariable[]) => void;
  tags: Tag[];
  fields: Field[];
  globalVariables: GlobalVariable[];
}

export function ExpressionVariableManager({ 
  variables, 
  onChange, 
  tags, 
  fields, 
  globalVariables 
}: ExpressionVariableManagerProps) {
  const getSourceOptions = (sourceType: string) => {
    switch (sourceType) {
      case 'tag':
        return tags;
      case 'field':
        return fields;
      case 'variable':
        return globalVariables;
      default:
        return [];
    }
  };

  const addVariable = () => {
    const newVariable: ExpressionVariable = {
      id: Date.now().toString(),
      alias: '',
      sourceType: 'field',
      sourceId: ''
    };
    onChange([...variables, newVariable]);
  };

  const updateVariable = (id: string, field: keyof ExpressionVariable, value: string) => {
    onChange(variables.map(v => {
      if (v.id === id) {
        const updated = { ...v, [field]: value };
        if (field === 'sourceType') {
          updated.sourceId = '';
        }
        return updated;
      }
      return v;
    }));
  };

  const deleteVariable = (id: string) => {
    onChange(variables.filter(v => v.id !== id));
  };

  const getSourceName = (variable: ExpressionVariable) => {
    const sources = getSourceOptions(variable.sourceType);
    const source = sources.find(s => s.id === variable.sourceId);
    return source?.name || '';
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-medium">Expression Variables</h4>
        <Button size="sm" variant="outline" onClick={addVariable}>
          <Plus className="w-3 h-3 mr-1" />
          Add Variable
        </Button>
      </div>

      {variables.length === 0 && (
        <div className="text-center py-6 text-sm text-muted-foreground border border-dashed rounded-lg">
          No variables defined. Click "Add Variable" to create one.
        </div>
      )}

      {variables.map((variable) => (
        <div key={variable.id} className="border rounded-lg p-3 space-y-2 bg-card">
          <div className="flex items-center gap-2">
            <div className="flex-1 grid grid-cols-3 gap-2">
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Alias</label>
                <Input
                  placeholder="e.g., A"
                  value={variable.alias}
                  onChange={(e) => updateVariable(variable.id, 'alias', e.target.value)}
                  className="h-8 text-xs font-mono"
                />
              </div>

              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Type</label>
                <Select 
                  value={variable.sourceType} 
                  onValueChange={(value) => updateVariable(variable.id, 'sourceType', value)}
                >
                  <SelectTrigger className="h-8 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-background border z-50">
                    <SelectItem value="field">Field</SelectItem>
                    <SelectItem value="tag">Tag</SelectItem>
                    <SelectItem value="variable">Variable</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Source</label>
                <Select 
                  value={variable.sourceId} 
                  onValueChange={(value) => updateVariable(variable.id, 'sourceId', value)}
                >
                  <SelectTrigger className="h-8 text-xs">
                    <SelectValue placeholder="Select source" />
                  </SelectTrigger>
                  <SelectContent className="bg-background border z-50">
                    {getSourceOptions(variable.sourceType).length === 0 ? (
                      <div className="px-2 py-1 text-xs text-muted-foreground">
                        No {variable.sourceType}s available
                      </div>
                    ) : (
                      getSourceOptions(variable.sourceType).map(option => (
                        <SelectItem key={option.id} value={option.id}>
                          {option.name}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Button
              size="sm"
              variant="ghost"
              onClick={() => deleteVariable(variable.id)}
              className="h-8 w-8 p-0 text-destructive hover:bg-destructive/10 mt-5"
            >
              <Trash2 className="h-3 w-3" />
            </Button>
          </div>

          {variable.alias && variable.sourceId && (
            <div className="flex items-center gap-2 text-xs">
              <Badge variant="secondary" className="font-mono">{variable.alias}</Badge>
              <span className="text-muted-foreground">→</span>
              <span className="text-muted-foreground">
                {variable.sourceType}: {getSourceName(variable)}
              </span>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
