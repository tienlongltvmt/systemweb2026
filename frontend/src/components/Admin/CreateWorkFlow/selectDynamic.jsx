
import {
    SelectFieldDefault
} from '@helpers/index';
import {
    FormHelperText,
    Grid, Typography
} from '@material-ui/core';
import IconButton from '@material-ui/core/IconButton';
import RemoveIcon from '@material-ui/icons/Remove';
import * as _ from 'lodash';
import React, { useState, useEffect } from 'react';
import AutoSelect from './autoSelect'
import clsx from 'clsx';

export const buttonCheckAll = {
    id: 'all',
    label: "All",
    title: "All",
    value: 'all'
  }

const DynamicAtt = ({
    selectField,
    listNewAttribute,
    selectedAttributes,
    listNewAttributeConvert,
    index,
    classes,
    control,
    isSearching,
    selectFields,
    handleChangeAttributeIDSelect,
    handleChangeAttributeSelectCustom,
    handleRemoveFields,
    transferId,
    setSelectFields,
    wType,
    errors,
    setValue
}) => {
    const [listOption, setListOption] = useState([]);
    const [initValue, setInitValue] = useState([]);
    useEffect(() => {

        const isSelectDisabled =
            !selectField.attribute_id ||
                selectField.attribute_id.id === ''
                ? true
                : false;
        const dynamicAttributeOption = selectField?.attribute_id
            ? !_.isEmpty(listNewAttribute) &&
            listNewAttribute
                .filter((item) => {
                    return (
                        item.attribute_id === selectField?.attribute_id?.id
                    );
                })
                .map((ele) => {
                    return ele?.attribute_value;
                })[0]
                ?.map((item) => {
                    return {
                        label: item?.attribute_value,
                        title: item?.attribute_code && item?.attribute_value ? `[${item?.attribute_code}] - ${item?.attribute_value}` : item?.attribute_value,
                        id: item?.attribute_value_id,
                    };
                })
            : [];

        if (Array.isArray(dynamicAttributeOption) && dynamicAttributeOption.length > 0) {
            let list = dynamicAttributeOption.map(item => {
                return { ...item, value: item.id }
            })
            let listSort = list.sort((a, b) => a.title.localeCompare(b.title));
            listSort.unshift(buttonCheckAll);
            setListOption(listSort);
            let initOption = transferId(selectField.value_ids, dynamicAttributeOption);
            if(selectField?.value_ids.length <= 0 ) return setInitValue([])
            setInitValue(initOption.map(item => {
                return {...item, value: item.id}
            }));

        }
        if(selectField?.value_ids.length <= 0 ) {
            setInitValue([])
            setListOption([])
        } 

    }, [listNewAttributeConvert,listNewAttribute, selectField])

    var listConvertAttr = [];
    for (var i = 0; i < listNewAttributeConvert.length; i++) {
        if (
            selectedAttributes
                .map((e) => e?.id)
                .indexOf(listNewAttributeConvert[i].id) === -1
        ) {
            listConvertAttr.push(listNewAttributeConvert[i]);
        }
    }
    useEffect(()=>{
        if(_.isEmpty(wType)){
            setInitValue([])
            setListOption([])
        }
    },[wType])

    useEffect(() => {
        if(selectFields){
            setValue(`optimize-${index}`,selectField?.attribute_id)    
        }
    },[selectFields])
    
    const isError = _.get(errors,`optimize-${index}`,false)
    return (
        <>
            <Grid
                key={`selectField.id ${index}`}
                item
                container
                className={classes.listBoxFirst}
            >
                <Grid md={5} xs={12} style={{ padding: 4 }}>
                    <SelectFieldDefault
                        isNoLabel={false}
                        handleChange={(event) =>
                            handleChangeAttributeIDSelect(index, event)
                        }
                        control={control}
                        dataOption={isSearching ? [] : listConvertAttr}
                        isSearching={isSearching}
                        //  onChangeSearch={_.debounce(onChangeSearch, 100)}
                        defaultValue={selectField.attribute_id}
                        label="Tên thuộc tính"
                        styleLabel={{
                            marginBottom: 12
                        }}
                        placeholder="Tên thuộc tính"
                        name={`optimize-${index}`}
                    />
                </Grid>
                <Grid
                    md={5}
                    xs={12}
                    className={clsx(classes.multilpleSelect,{[classes.errorField]:isError})}
                    style={{ padding: 4 }}
                >
                    <Typography style={{color: '#000000', marginBottom: 12}}>Giá trị thuộc tính</Typography>
                    <div>
                        
                        { Array.isArray(listOption) && <AutoSelect 
                            options={listOption}
                            defaultValue={initValue}
                            handleChange={handleChangeAttributeSelectCustom}
                            index={index}
                            selectFields={selectFields}
                            setSelectFields={setSelectFields}
                            />}
                    </div>
                    <FormHelperText className={classes.textErrorForm}>
                      {isError && _.get(errors,`optimize-${index}`,false).message}
                    </FormHelperText>
                </Grid>
                <Grid
                    md={1}
                    xs={1}
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                    }}
                >
                    <IconButton
                        style={{
                            marginTop: 15,
                            width: 24,
                            height: 24,
                            background: '#c4c4c4',
                        }}
                        aria-label="delete"
                        disabled={selectFields.length === 1}
                        onClick={() => handleRemoveFields(index)}
                    >
                        <RemoveIcon />
                    </IconButton>
                </Grid>
            </Grid>
        </>
    );
}

export default DynamicAtt;