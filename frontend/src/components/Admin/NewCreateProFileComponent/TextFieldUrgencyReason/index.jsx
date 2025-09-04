import { TextFieldDefault } from '@helpers/';
import React from 'react';
import { useTranslation } from 'react-i18next';
import useStyles from './styles';
import * as _ from 'lodash';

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
    } = props;
    const { t } = useTranslation();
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
                maxLength={150}
                textDefault={textDefault}
                isCountLength={isShowMaxLength}
                disabled={disabled}
                error={_.get(error, name || 'urgency_reason', '')}
            />
        </div>
    );
};

export default TextFieldUrgencyReason;
