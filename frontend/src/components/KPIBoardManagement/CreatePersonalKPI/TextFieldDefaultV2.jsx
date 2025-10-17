import React from 'react';
import TextFieldDefault from "@commons/TextFieldDefault";

/**
 * Phiên bản nâng cấp dành riêng cho form có react-hook-form.
 * Giữ nguyên mọi props cũ của TextFieldDefault để tránh break code.
 */
const TextFieldDefaultV2 = (props) => {
  const { control, name, error, ...rest } = props;

  return (
    <TextFieldDefault
      {...rest}
      control={control}
      name={name}
      error={error}
      textFieldStyle={{
        ...rest.textFieldStyle,
        border:
          error
            ? '1px solid #EE0000' // border đỏ khi lỗi
            : rest.textFieldStyle?.border || undefined,
      }}
    />
  );
};

export default TextFieldDefaultV2;
