"use client";

import * as React from "react";
import { View, Text, StyleSheet } from "react-native";
import {
  Controller,
  FormProvider,
  useFormContext,
  useFormState,
  type ControllerProps,
  type FieldPath,
  type FieldValues,
} from "react-hook-form";

import { Label } from "./label";

const Form = FormProvider;

type FormFieldContextValue<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
> = {
  name: TName;
};

const FormFieldContext = React.createContext<FormFieldContextValue>(
  {} as FormFieldContextValue,
);

const FormField = <
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>({
  ...props
}: ControllerProps<TFieldValues, TName>) => {
  return (
    <FormFieldContext.Provider value={{ name: props.name }}>
      <Controller {...props} />
    </FormFieldContext.Provider>
  );
};

const useFormField = () => {
  const fieldContext = React.useContext(FormFieldContext);
  const itemContext = React.useContext(FormItemContext);
  const { getFieldState } = useFormContext();
  const formState = useFormState({ name: fieldContext.name });
  const fieldState = getFieldState(fieldContext.name, formState);

  if (!fieldContext) {
    throw new Error("useFormField should be used within <FormField>");
  }

  const { id } = itemContext;

  return {
    id,
    name: fieldContext.name,
    formItemId: `${id}-form-item`,
    formDescriptionId: `${id}-form-item-description`,
    formMessageId: `${id}-form-item-message`,
    ...fieldState,
  };
};

type FormItemContextValue = {
  id: string;
};

const FormItemContext = React.createContext<FormItemContextValue>(
  {} as FormItemContextValue,
);

const FormItem = ({
  style,
  children,
  ...props
}: {
  style?: any;
  children: React.ReactNode;
}) => {
  const id = React.useId();

  return (
    <FormItemContext.Provider value={{ id }}>
      <View style={[styles.item, style]} {...props}>
        {children}
      </View>
    </FormItemContext.Provider>
  );
};

const FormLabel = ({
  style,
  ...props
}: React.ComponentProps<typeof Label>) => {
  const { error, formItemId } = useFormField();

  return (
    <Label
      style={[
        error && styles.labelError,
        style,
      ]}
      {...props}
    />
  );
};

const FormControl = ({ ...props }: { children: React.ReactElement }) => {
  const { error, formItemId, formDescriptionId, formMessageId } =
    useFormField();

  return (
    <View
      accessibilityLabel={formItemId}
      accessibilityHint={
        !error
          ? `${formDescriptionId}`
          : `${formDescriptionId} ${formMessageId}`
      }
      accessibilityInvalid={!!error}
      {...props}
    />
  );
};

const FormDescription = ({
  style,
  children,
  ...props
}: {
  style?: any;
  children: React.ReactNode;
}) => {
  const { formDescriptionId } = useFormField();

  return (
    <Text
      nativeID={formDescriptionId}
      style={[styles.description, style]}
      {...props}
    >
      {children}
    </Text>
  );
};

const FormMessage = ({
  style,
  children,
  ...props
}: {
  style?: any;
  children?: React.ReactNode;
}) => {
  const { error, formMessageId } = useFormField();
  const body = error ? String(error?.message ?? "") : children;

  if (!body) {
    return null;
  }

  return (
    <Text
      nativeID={formMessageId}
      style={[styles.message, style]}
      {...props}
    >
      {body}
    </Text>
  );
};

const styles = StyleSheet.create({
  item: {
    gap: 8,
    marginBottom: 16,
  },
  labelError: {
    color: "#ef4444", // destructive
  },
  description: {
    fontSize: 12,
    color: "#64748b", // muted-foreground
  },
  message: {
    fontSize: 12,
    fontWeight: "500",
    color: "#ef4444", // destructive
  },
});

export {
  useFormField,
  Form,
  FormItem,
  FormLabel,
  FormControl,
  FormDescription,
  FormMessage,
  FormField,
};
