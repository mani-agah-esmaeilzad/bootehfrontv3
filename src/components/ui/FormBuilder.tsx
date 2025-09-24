// src/components/ui/FormBuilder.tsx

import React from 'react';
import { useForm, Control } from 'react-hook-form';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

// تعریف انواع مختلف فیلدها
type FieldType = 'input' | 'textarea' | 'switch' | 'select';

// تعریف گزینه‌ها برای فیلد Select
interface SelectOption {
  value: string;
  label: string;
}

// تعریف ساختار هر فیلد
export interface FormFieldConfig {
  name: string;
  label: string;
  type: FieldType;
  placeholder?: string;
  rows?: number; // برای textarea
  options?: SelectOption[]; // برای select
  className?: string;
  conditionalRender?: (form: ReturnType<typeof useForm>) => boolean;
}

interface FormBuilderProps {
  form: ReturnType<typeof useForm<any>>;
  fields: FormFieldConfig[];
  className?: string;
}

// کامپوننت اصلی
export const FormBuilder: React.FC<FormBuilderProps> = ({ form, fields, className }) => {
  const renderField = (fieldConfig: FormFieldConfig, field: any) => {
    switch (fieldConfig.type) {
      case 'input':
        return <Input placeholder={fieldConfig.placeholder} {...field} value={field.value ?? ''} />;
      case 'textarea':
        return <Textarea placeholder={fieldConfig.placeholder} rows={fieldConfig.rows} {...field} value={field.value ?? ''} />;
      case 'switch':
        return <Switch checked={field.value} onCheckedChange={field.onChange} />;
      case 'select':
        return (
          <Select onValueChange={field.onChange} value={field.value ?? ''}>
            <FormControl>
              <SelectTrigger>
                <SelectValue placeholder={fieldConfig.placeholder} />
              </SelectTrigger>
            </FormControl>
            <SelectContent>
              {fieldConfig.options?.map(opt => <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>)}
            </SelectContent>
          </Select>
        );
      default:
        return null;
    }
  };

  return (
    <div className={className}>
      {fields.map((fieldConfig) => {
        const shouldRender = fieldConfig.conditionalRender ? fieldConfig.conditionalRender(form) : true;
        if (!shouldRender) return null;

        return (
          <FormField
            key={fieldConfig.name}
            control={form.control}
            name={fieldConfig.name}
            render={({ field }) => (
              <FormItem className={fieldConfig.className}>
                <div className={fieldConfig.type === 'switch' ? 'flex flex-row items-center justify-between rounded-lg border p-4' : ''}>
                  <FormLabel>{fieldConfig.label}</FormLabel>
                  <FormControl>{renderField(fieldConfig, field)}</FormControl>
                </div>
                <FormMessage />
              </FormItem>
            )}
          />
        );
      })}
    </div>
  );
};
