import { useState } from 'react';
import { Tag, Field, GlobalVariable } from '@/types/flow';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ExpressionBuilder, ExpressionNode } from './ExpressionBuilder';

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

  const handleSave = () => {
    onSave({
      expression
    });
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Configure If Block - Expression Builder</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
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
        </div>

        <div className="flex justify-end gap-2 pt-4 border-t">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSave}>Save Configuration</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default IfNodeConfigModal;