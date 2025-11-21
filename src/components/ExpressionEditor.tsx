import { useState, useEffect } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { ExpressionVariable } from './ExpressionVariableManager';
import { Badge } from '@/components/ui/badge';

interface ExpressionEditorProps {
  expression: string;
  onChange: (expression: string) => void;
  variables: ExpressionVariable[];
}

export function ExpressionEditor({ expression, onChange, variables }: ExpressionEditorProps) {
  const [errors, setErrors] = useState<string[]>([]);

  useEffect(() => {
    validateExpression();
  }, [expression, variables]);

  const validateExpression = () => {
    const newErrors: string[] = [];

    if (!expression.trim()) {
      setErrors([]);
      return;
    }

    // Check for balanced parentheses
    let parenthesesCount = 0;
    for (const char of expression) {
      if (char === '(') parenthesesCount++;
      if (char === ')') parenthesesCount--;
      if (parenthesesCount < 0) {
        newErrors.push('Unbalanced parentheses');
        break;
      }
    }
    if (parenthesesCount > 0) {
      newErrors.push('Unbalanced parentheses');
    }

    // Check for undefined variables
    const aliasPattern = /\b[A-Za-z_][A-Za-z0-9_]*\b/g;
    const usedAliases = expression.match(aliasPattern) || [];
    const definedAliases = variables.map(v => v.alias).filter(a => a);
    const keywords = ['and', 'or', 'not', 'true', 'false', 'null', 'undefined', 'if', 'else', 'return'];
    
    const undefinedAliases = usedAliases.filter(
      alias => !definedAliases.includes(alias) && !keywords.includes(alias.toLowerCase())
    );

    if (undefinedAliases.length > 0) {
      newErrors.push(`Undefined variables: ${[...new Set(undefinedAliases)].join(', ')}`);
    }

    setErrors(newErrors);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-medium">Expression Editor</h4>
        {variables.length > 0 && (
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            Available: {variables.filter(v => v.alias).map(v => (
              <Badge key={v.id} variant="outline" className="font-mono text-xs">
                {v.alias}
              </Badge>
            ))}
          </div>
        )}
      </div>

      <Textarea
        placeholder="Write your expression using the variables defined above...&#10;Example: (A > 10 and B == 'active') or C != null"
        value={expression}
        onChange={(e) => onChange(e.target.value)}
        className="font-mono text-sm min-h-[120px]"
      />

      {expression.trim() && (
        <Alert variant={errors.length > 0 ? 'destructive' : 'default'} className="py-2">
          <div className="flex items-start gap-2">
            {errors.length > 0 ? (
              <>
                <AlertCircle className="h-4 w-4 mt-0.5" />
                <div className="flex-1">
                  <AlertDescription className="text-xs">
                    {errors.map((error, index) => (
                      <div key={index}>• {error}</div>
                    ))}
                  </AlertDescription>
                </div>
              </>
            ) : (
              <>
                <CheckCircle2 className="h-4 w-4 mt-0.5 text-green-600" />
                <AlertDescription className="text-xs text-green-600">
                  Expression syntax looks valid
                </AlertDescription>
              </>
            )}
          </div>
        </Alert>
      )}

      <div className="text-xs text-muted-foreground space-y-1 border-t pt-2">
        <p className="font-medium">Supported operators:</p>
        <div className="grid grid-cols-2 gap-1">
          <div>Comparison: ==, !=, &gt;, &lt;, &gt;=, &lt;=</div>
          <div>Logical: and, or, not</div>
          <div>Grouping: ( )</div>
        </div>
      </div>
    </div>
  );
}
