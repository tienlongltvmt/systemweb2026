import React, {useCallback} from 'react';
import iconPlus from '@assets/icon/iconPlus.svg';
import iconMinus from '@assets/icon/iconMinus.svg';
import { Box, Divider, Grid } from '@material-ui/core';
import SelectFieldDefault from '@helpers/SelectFieldDefault';
import Input from '@material-ui/core/Input';
import TextFieldDefault from '@helpers/CommonDialog/TextFieldDefault';

import useStyles from './styles';
import * as _ from 'lodash';


const AttributeField =(props) => {
    const {index, remove, item, control, append, fields,
        listAttributes, setValue } = props;
        
    const classes = useStyles();
    const convertData = (rawData) => {
        const convertDataAttribute = !_.isEmpty(rawData) ? ( rawData.map((item) => ({
            id: item.attribute_value_id,
            value: item.attribute_value_id,
            label: item?.code && item.attribute_value?`[${item?.code}] - ${item.attribute_value}` : item.attribute_value  ? item.attribute_value : item?.code ?item?.code : '',
        }))) : [];
        return convertDataAttribute;
    };

    React.useEffect(() => {
        if (!_.isEmpty(fields)) {
            setValue(`attributes.${index}.attribute_id`, fields[index].attribute_id);
            const attributeValueSelected = fields[index]?.attribute_value?.find((item) => item?.select);
            if (attributeValueSelected) {
                setValue(`attributes.${index}.attribute_value_id`,
                    {id: attributeValueSelected.attribute_value_id,
                        value: attributeValueSelected.attribute_value_id,
                        label: attributeValueSelected.attribute_value
                    }
                );
            }
        }
    }, [fields]);
    return (
        <>
            {
                !_.isEmpty(fields) && (
                    <Box key={index}>
                        <Grid item container >
                            {/* <Grid md={6} xs={12}>
                                <Box className={classes.boxMargin}>
                                    <SelectFieldDefault
                                        isNoLabel
                                        // handleChange={handleChange}
                                        control={control}
                                        defaultValue={
                                            {id: fields[index].attribute_id,
                                                value: fields[index].attribute_id,
                                                label: fields[index].attribute
                                            }
                                        }
                                        dataOption={[{ id: fields[index].attribute_id,
                                            value: fields[index].attribute_id,
                                            label: fields[index].attribute
                                        }]}
                                        notEmpty
                                        // label={fields[index]?.attribute || ''}
                                        name={`attributes.${index}.attribute_id`}
                                    />
                                </Box>
                            </Grid> */}
                            <Grid md={6} xs={12}>
                                <Box className={classes.boxMargin}>
                                    <SelectFieldDefault
                                        isNoLabel
                                        // handleChange={handleChange}
                                        control={control}
                                        dataOption={convertData(fields[index].attribute_value)}
                                        notEmpty
                                        placeholder={`${fields[index]?.attribute_id.label}`}
                                        // label={fields[index]?.attribute_value || ''}
                                        name={`attributes.${index}.attribute_value_id`}
                                    />
                                </Box>
                            </Grid>
                        </Grid>
                    </Box>
                )
            }
        </>
    );
};
export default React.memo(AttributeField);