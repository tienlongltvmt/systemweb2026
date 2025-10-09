import { TextFieldDefault } from '@helpers/';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import useStyles from './styles';
import * as _ from 'lodash';
import InputAdornment from "@material-ui/core/InputAdornment";
import IconButton from "@material-ui/core/IconButton";
import Visibility from "@material-ui/icons/Visibility";
import VisibilityOff from "@material-ui/icons/VisibilityOff";

const TextFieldUrgencyReason = (props) => {
    const classes = useStyles();
    const {
        textDefault = '',
        handleOnChange,
        control,
        disabled,
        error,
        style,
        title,
        placeholder,
        isRequire = true,
        isShowMaxLength = true,
        name,
        maxLength = 150,
        type
    } = props;
    const { t } = useTranslation();

    // ✅ Thêm state để toggle password
    const [showPassword, setShowPassword] = useState(false);

    return (
        <div style={style} className={classes.divUrgency}>
            <TextFieldDefault
            title={title || t('ly_do_khan_cap')}
            isNoLabel={false}
            placeholder={placeholder || t('nhap_ly_do_khan_cap')}
            name={name || 'urgency_reason'}
            idError={name || 'urgency_reason'}
            control={control}
            requireSignal
            require={isRequire}
            handleOnChange={handleOnChange}
            maxLength={maxLength}
            textDefault={textDefault}
            isCountLength={isShowMaxLength}
            disabled={disabled}
            error={_.get(error, name || 'urgency_reason', '')}
            type={type === "password" ? (showPassword ? "text" : "password") : "text"} // 👈 logic check
            InputProps={{
                endAdornment:
                type === "password" ? ( // 👈 chỉ render icon khi là password
                    <InputAdornment position="end">
                    <IconButton onClick={() => setShowPassword(!showPassword)} edge="end">
                        {showPassword ? <Visibility /> : <VisibilityOff />}
                    </IconButton>
                    </InputAdornment>
                ) : null,
            }}
            />
        </div>
    );
};

export default TextFieldUrgencyReason;
