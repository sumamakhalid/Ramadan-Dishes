import React, { forwardRef } from 'react';
import { TextInput, TextInputProps } from 'react-native';
import { Control, Controller, FieldPath, FieldValues } from 'react-hook-form';
import type { LucideIcon } from 'lucide-react-native';
import { Input } from './Input';

interface FormInputProps<T extends FieldValues> extends Omit<TextInputProps, 'value' | 'onChangeText' | 'style'> {
  control: Control<T>;
  name: FieldPath<T>;
  label?: string;
  icon?: LucideIcon;
  password?: boolean;
  /** Tidies the text while it is typed, e.g. adds slashes to a date. */
  format?: (text: string) => string;
}

/**
 * <Input> bound to react-hook-form. Shows the field's error (client-side zod
 * message or a server error set with setError) under the input.
 */
function FormInputInner<T extends FieldValues>(
  { control, name, format, ...inputProps }: FormInputProps<T>,
  ref: React.ForwardedRef<React.ComponentRef<typeof TextInput>>,
) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { value, onChange, onBlur }, fieldState: { error } }) => (
        <Input
          ref={ref}
          value={value ?? ''}
          onChangeText={format ? text => onChange(format(text)) : onChange}
          onBlur={onBlur}
          error={error?.message}
          {...inputProps}
        />
      )}
    />
  );
}

export const FormInput = forwardRef(FormInputInner) as <T extends FieldValues>(
  props: FormInputProps<T> & { ref?: React.Ref<React.ComponentRef<typeof TextInput>> },
) => React.ReactElement;
