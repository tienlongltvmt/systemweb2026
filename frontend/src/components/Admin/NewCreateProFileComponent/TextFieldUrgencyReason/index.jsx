import { TextFieldDefault } from '@helpers/';
import React from 'react';
import { useTranslation } from 'react-i18next';
import useStyles from './styles';

const TextFieldUrgencyReason = (props) => {
    const classes = useStyles();
    const { textDefault = '', handleOnChange, control, disabled, error } = props;
    const { t } = useTranslation();
    return (
        <div className={classes.divUrgency}>
            <TextFieldDefault
                title={t('ly_do_khan_cap')}
                isNoLabel={false}
                placeholder={t('nhap_ly_do_khan_cap')}
                name="urgency_reason"
                idError="urgency_reason"
                control={control}
                requireSignal
                require
                handleOnChange={handleOnChange}
                maxLength={300}
                textDefault={textDefault}
                isCountLength
                disabled={disabled}
                error={_.get(error, 'urgency_reason', '')}
            />
        </div>
    );
};

export default TextFieldUrgencyReason;
