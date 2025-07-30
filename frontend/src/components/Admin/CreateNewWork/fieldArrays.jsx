import React, {useCallback, useEffect} from 'react';
import {  useFieldArray } from 'react-hook-form';
import useStyles from './styles';
import * as _ from 'lodash';
import AttributeField from './fieldAttribute';

const Fields =(props) => {
    const { control, register, setValue, getValues,
        listConverCommitment,defaultValues,errors,
        listConvertFundCenter,watch_budget_lines,
        fieldsName, handleChangeAttribute
    } = props;
    const { fields, append, remove } = useFieldArray({
        control,
        name:fieldsName
    });
    return (
        <>
            {fields.map((item, index) => {
                return (
                    <>
                        {
                            <AttributeField
                                handleChangeAttribute={handleChangeAttribute}
                                key={item.id}
                                remove={remove}
                                append={append}
                                fields={fields}
                                control={control}
                                index={index}
                                errors={errors}
                                item={item}
                                setValue={setValue}
                                getValues={getValues}
                            />                         
                        }
                    </>
                );
            })}
        </>
    );
};
export default React.memo(Fields);