import { useState } from 'react';
import { Tag, Field, GlobalVariable } from '@/types/flow';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ExpressionBuilder, ExpressionNode } from './ExpressionBuilder';
import { ExpressionVariableManager, ExpressionVariable } from './ExpressionVariableManager';
import { ExpressionEditor } from './ExpressionEditor';

interface IfNodeConfigModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (config: any) => void;
  initialConfig?: any;
  tags: Tag[];
  fields: Field[];
  variables: GlobalVariable[];
}

export function IfNodeConfigModal({ open, onClose, onSave, initialConfig, tags, fields, variables }: IfNodeConfigModalProps) {
  const [expression, setExpression] = useState<ExpressionNode[]>(
    initialConfig?.expression || []
  );
  const [expressionVariables, setExpressionVariables] = useState<ExpressionVariable[]>(
    initialConfig?.expressionVariables || []
  );
  const [expressionText, setExpressionText] = useState<string>(
    initialConfig?.expressionText || ''
  );

  const handleSave = () => {
    onSave({
      expression,
      expressionVariables,
      expressionText
    });
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Configure If Block</DialogTitle>
        </DialogHeader>
        
        <Tabs defaultValue="nested" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="nested">Nested Conditions</TabsTrigger>
            <TabsTrigger value="expression">Expression Builder</TabsTrigger>
          </TabsList>
          
          <TabsContent value="nested" className="space-y-4 mt-4">
            <p className="text-sm text-muted-foreground">
              Build nested if-else-elseif conditions. You can add conditions, nest them, and create complex logic flows.
            </p>
            
            <ExpressionBuilder
              expression={expression}
              onChange={setExpression}
              tags={tags}
              fields={fields}
              variables={variables}
            />
          </TabsContent>
          
          <TabsContent value="expression" className="space-y-4 mt-4">
            <p className="text-sm text-muted-foreground">
              Define variables as aliases, then write expressions using them with validation.
            </p>
            
            <ExpressionVariableManager
              variables={expressionVariables}
              onChange={setExpressionVariables}
              tags={tags}
              fields={fields}
              globalVariables={variables}
            />
            
            <ExpressionEditor
              expression={expressionText}
              onChange={setExpressionText}
              variables={expressionVariables}
            />
          </TabsContent>
        </Tabs>

        <div className="flex justify-end gap-2 pt-4 border-t">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSave}>Save Configuration</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default IfNodeConfigModal;