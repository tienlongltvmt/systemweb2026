import React, { useEffect } from 'react';
import clsx from 'clsx';
import { useController } from 'react-hook-form';
import { TextField, FormHelperText, Box, Typography, Tooltip } from '@material-ui/core';
import useStyles from './styles';
import { Editor } from '@tinymce/tinymce-react';
import icons from '@assets/icon';
import { useTranslation } from 'react-i18next';

const TextFieldCustom = (props) => {
  const {
    id,
    title,
    defaultValue,
    placeholder,
    disableUnderline,
    disabled,
    value,
    name,
    fullWidth,
    type,
    require,
    multiline,
    maxLength,
    isNoLabel,
    noBorder,
    rows,
    requireSignal,
    handleOnChange,
    control,
    error,
    valueLength,
    isCountLength,
    handleOnBlur,
    textDefault,
    isSuggest,
    titleSuggest,
    idError,
    readOnly,
    isTel,
    InputProps,
    appendStyle,
    textFieldStyle,
    customTitleStyle,
    titleWrapperStyle,
    rules,
    maxDecimalPlaces,
  } = props;

  const classes = useStyles();
  const { t } = useTranslation();

  const {
    field: { ref, ...inputProps },
  } = useController({
    name,
    control,
    value,
    defaultValue: defaultValue || '',
    rules: rules || { required: require || requireSignal },
  });

  const isError = Boolean(error);

  const [text, setText] = React.useState('');
  useEffect(() => {
    setText(textDefault);
  }, [textDefault]);
  useEffect(() => {
    setText(inputProps.value == 0 ? inputProps.value : (inputProps.value || ''));
  }, [inputProps.value]);

  // chỉ trim 2 đầu chuỗi (không đụng khoảng trắng giữa các từ)
  const trimBoth = (v) => (typeof v === 'string' ? v.trim() : v ?? '');

  // Chặn nhập chữ "e", "E", "+", "-" khi type là number
  const onKeyDownInput = (event) => {
    if (type === 'number') {
      const key = event.key;
      // Chặn các ký tự: e, E, +, - (trừ khi là dấu trừ ở đầu)
      if (key === 'e' || key === 'E' || key === '+' || (key === '-' && text && text.length > 0)) {
        event.preventDefault();
        return;
      }
    }
  };

  // KHÔNG trim khi gõ — giữ nguyên người dùng nhập
  const onChangeInput = (event) => {
    let raw = event?.target?.value ?? '';

    // Chặn chữ "e", "E" trong input type number
    if (type === 'number' && raw !== '') {
      // Loại bỏ các ký tự "e", "E" nếu có
      raw = raw.replace(/[eE]/g, '');
    }

    // Validate số thập phân nếu có maxDecimalPlaces
    if (type === 'number' && maxDecimalPlaces !== undefined && raw !== '') {
      const decimalPart = raw.toString().split('.')[1];
      if (decimalPart && decimalPart.length > maxDecimalPlaces) {
        // Giữ nguyên giá trị cũ nếu vượt quá số thập phân cho phép
        raw = text;
      }
    }

    // Nếu là type number và có rules validate, kiểm tra real-time
    if (type === 'number' && rules?.validate && raw !== '') {
      const numValue = Number(raw);
      if (!isNaN(numValue)) {
        // Kiểm tra validate function
        const validateResult = rules.validate(raw);
        if (validateResult !== true) {
          raw = text; // giữ nguyên giá trị cũ nếu không hợp lệ
        }
      }
    } else if (type === 'number' && rules && raw !== '') {
      // Fallback cho min/max cũ
      const numValue = Number(raw);
      if (!isNaN(numValue)) {
        if (rules.min !== undefined && numValue < rules.min.value) {
          raw = text;
        }
        if (rules.max !== undefined && numValue > rules.max.value) {
          raw = text;
        }
      }
    }
    
    setText(raw);
    if (handleOnChange) handleOnChange(name, raw);
    // đẩy nguyên văn vào RHF
    return { ...event, target: { ...event.target, value: raw } };
  };

  // CHỈ trim khi blur — áp dụng cho toàn bộ chuỗi
  const onBlurInput = (event) => {
    const raw = event?.target?.value ?? '';
    const trimmed = trimBoth(raw);

    // nếu có thay đổi sau khi trim, cập nhật cả UI và RHF
    if (trimmed !== raw) {
      setText(trimmed);
      // cập nhật value cho RHF
      inputProps.onChange({ target: { value: trimmed } });
      if (handleOnBlur) handleOnBlur(name, trimmed);
      // tiếp tục onBlur của RHF
      inputProps.onBlur({ ...event, target: { ...event.target, value: trimmed } });
      event?.preventDefault?.();
      return;
    }

    if (handleOnBlur) handleOnBlur(name, raw);
    inputProps.onBlur(event);
  };

  // KHÔNG trim khi paste — chèn nguyên văn (chỉ cắt maxLength nếu có)
  const handlePaste = (e) => {
    if (readOnly || disabled) return;
    e.preventDefault();

    const clip = (e.clipboardData || window.clipboardData)?.getData('text') || '';
    const el = e.target;
    const start = el.selectionStart ?? (text?.length || 0);
    const end = el.selectionEnd ?? (text?.length || 0);

    const nextRaw = (text || '').slice(0, start) + clip + (text || '').slice(end);
    const next = maxLength ? nextRaw.slice(0, maxLength) : nextRaw;

    setText(next);
    if (handleOnChange) handleOnChange(name, next);
    inputProps.onChange({ target: { value: next } }); // RHF nhận nguyên văn
  };

  return (
    <Box
      className={clsx(classes.formContainer, {
        [classes.formContainerShowBorderErrorSubmit]: isError,
      })}
      style={appendStyle}
    >
      {!isNoLabel ? (
        require ? (
          <Box display="flex" style={{ justifyContent: 'space-between' }}>
            <div style={{ ...styleDivTitle, ...titleWrapperStyle }}>
              <Typography className={clsx(classes.titleVertical, 'custom-title-style')} style={customTitleStyle}>
                {title}
              </Typography>
              <Typography className={classes.required}> &nbsp;*</Typography>
              &nbsp;&nbsp;
              {isSuggest && (
                <Tooltip title={titleSuggest} arrow placement="top">
                  <img src={icons.iconSuggest} style={styleImg} />
                </Tooltip>
              )}
            </div>
            {isCountLength && (
              <Typography>
                {t('so_ky_tu')}:
                <span style={text?.length > maxLength ? styleTextError : styleTextLength}>
                  {text?.length ? text?.length : 0}/{maxLength}
                </span>
              </Typography>
            )}
          </Box>
        ) : (
          <Box style={{ display: 'flex', justifyContent: 'space-between', position: 'relative' }}>
            <div style={{ ...styleDivTitle, ...titleWrapperStyle }}>
              <Typography className={clsx(classes.titleVertical, 'custom-title-style')} style={customTitleStyle}>
                {title}
              </Typography>
              &nbsp;
              {isSuggest && (
                <Tooltip title={titleSuggest} arrow placement="top">
                  <img src={icons.iconSuggest} style={styleImg} />
                </Tooltip>
              )}
              {isCountLength && (
                <Typography style={{ position: 'absolute', right: 0 }}>
                  {t('so_ky_tu')}:
                  <span style={text?.length > maxLength ? styleTextError : styleTextLength}>
                    {text?.length ? text?.length : 0}/{maxLength}
                  </span>
                </Typography>
              )}
            </div>
          </Box>
        )
      ) : null}

      <TextField
        inputRef={ref}
        id={id}
        type={type}
        fullWidth={fullWidth}
        disabled={disabled}
        className={clsx(
          classes.contentInput,
          'custom-textfield-style',
          { [classes.contentInputError]: !disabled && isError },
          { [classes.contentInputDisable]: disabled },
          { [classes.clearBorder]: noBorder },
          { [classes.contentInputTel]: isTel },
          { 'multiline': multiline }
        )}
        defaultValue={defaultValue}
        placeholder={require && isNoLabel ? `${placeholder} *` : placeholder}
        control={control}
        multiline={multiline}
        rows={rows}
        InputProps={{
          // giữ nguyên theo code gốc của bạn
          disableUnderline: { disableUnderline },
          maxLength: maxLength ? maxLength : false,
          readOnly: readOnly,
          ...InputProps,
          inputProps: {
            ...(InputProps && InputProps.inputProps),
            // chỉ áp dụng khi không multiline
            ...(multiline
              ? {}
              : {
                  style: {
                    ...((InputProps && InputProps.inputProps && InputProps.inputProps.style) || {}),
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  },
                  title: text || '',
                }),
          },
        }}
        {...inputProps}
        style={{ resize: 'both', ...textFieldStyle }}
        onPaste={handlePaste}
        onKeyDown={onKeyDownInput}      // chặn nhập chữ "e" khi type number
        onChange={(e) => {
          const ev = onChangeInput(e);  // không trim khi gõ
          inputProps.onChange(ev);
        }}
        onBlur={onBlurInput}            // trim toàn chuỗi khi blur
        onInput={(e) => {
          if (maxLength) e.target.value = (e.target.value || '').slice(0, maxLength);
        }}
        value={text}
      />

      <FormHelperText className={classes.textErrorForm} id={idError}>
        {isError && t(error.message)}
      </FormHelperText>
    </Box>
  );
};

export default TextFieldCustom;

const styleTextLength = { marginLeft: 2 };
const styleTextError = { ...styleTextLength, color: '#F64E60' };
const styleImg = { width: 16, height: 16 };
const styleDivTitle = { display: 'flex', alignItems: 'center', marginBottom: 12 };
