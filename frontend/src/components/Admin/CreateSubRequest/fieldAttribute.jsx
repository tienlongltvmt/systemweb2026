import React, {useCallback,useState} from 'react';
import iconPlus from '@assets/icon/iconPlus.svg';
import iconMinus from '@assets/icon/iconMinus.svg';
import { Box, Divider, Grid } from '@material-ui/core';
import SelectFieldDefault from '@helpers/SelectFieldDefault';
import Input from '@material-ui/core/Input';
import TextFieldDefault from '@helpers/CommonDialog/TextFieldDefault';

import useStyles from './styles';
import * as _ from 'lodash';
import AttributeValueSelect from '@commons/share/AttributeValueSelect';


const AttributeField =(props) => {
    const {index, remove, item, control, append, fields, setValue,handleChangeAttribute,
        listAttributes, getValues, errors } = props;
        
    const classes = useStyles();
    const [valueAttr,setValueAttr] = useState(null);
    const convertData = (rawData) => {
        const convertDataAttribute = !_.isEmpty(rawData) ? ( rawData.map((item) => ({
            id: item.attribute_value_id,
            value: item.attribute_value_id,
            label: item?.code && item?.attribute_value?`[${item?.code}] - ${item.attribute_value}` : item.attribute_value  ? item.attribute_value : item?.code ?item?.code : '',
        }))) : [];
        return convertDataAttribute;
    };

    const changeArrt = async (newAtt) => {
        let getAtt = await getValues('attributes')
        getAtt[index].attribute_value_id = newAtt
        setValueAttr(newAtt)
        await handleChangeAttribute(getAtt)
    }

    React.useEffect(() => {
        if (!_.isEmpty(fields)) {
            setValue(`attributes.${index}.attribute_id`, fields[index].attribute_id);
            const attributeValueSelected = fields[index]?.attribute_value?.find((item) => item?.select);
            if (attributeValueSelected) {
                const formattedLabel = attributeValueSelected?.code && attributeValueSelected?.attribute_value
                    ? `[${attributeValueSelected.code}] - ${attributeValueSelected.attribute_value}`
                    : attributeValueSelected?.attribute_value || attributeValueSelected?.code || '';
                setValue(`attributes.${index}.attribute_value_id`,
                    {id: attributeValueSelected.attribute_value_id,
                        value: attributeValueSelected.attribute_value_id,
                        label: formattedLabel
                    }
                );
                setValueAttr({
                    id: attributeValueSelected.attribute_value_id,
                    value: attributeValueSelected.attribute_value_id,
                    label: formattedLabel
                });
            }
        }
    }, [fields]);
    return (
        <>
            {
                !_.isEmpty(fields) && (
                    <Box className={classes.boxMargin} style={{ padding: 4, marginBottom: 10 }}>
                        <AttributeValueSelect
                            require={fields[index]?.isFund ? false : true}
                            isNoLabel={false}
                            label={fields.length > 0 ? fields[index]?.attribute_id.label : ''}
                            handleChange={(attr) => changeArrt(attr)}
                            control={control}
                            dataOption={convertData(fields[index].attribute_value)}
                            notEmpty
                            placeholder={`${fields[index]?.attribute_id.label}`}
                            name={`attributes.${index}.attribute_value_id`}
                            error={_.get(errors, `attributes.${index}.attribute_value_id`, '')}
                            value={valueAttr}
                        />
                    </Box>
                )
            }
        </>
    );
};
export default React.memo(AttributeField);