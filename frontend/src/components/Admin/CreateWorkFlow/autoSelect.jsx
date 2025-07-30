/* eslint-disable no-use-before-define */
import { Typography } from '@material-ui/core';
import Checkbox from '@material-ui/core/Checkbox';
import TextField from '@material-ui/core/TextField';
import ExpandMoreOutlinedIcon from '@material-ui/icons/ExpandMoreOutlined';
import Autocomplete from '@material-ui/lab/Autocomplete';
import { withStyles } from '@material-ui/styles';
import React, { useEffect } from 'react';


const CustomAutoSelect = withStyles({
    inputRoot: {
        '&&[class*="MuiOutlinedInput-root"]': {
            padding: 1,
            paddingRight: 0
        },
        height: 'auto',
        maxHeight: 36,
        borderRadius: '10px',
        '& .MuiAutocomplete-tag': {
            maxWidth: '70%',
        },
        flexWrap: 'nowrap'
    },
    input: {}
})(Autocomplete);

export default function AutoSelect({options,
    defaultValue, handleChange, index, selectFields, positionStep, positionAttribute,
    setSelectFields, type, stageFileds, setStageFileds, position, }) {
    const [listSelected, setListSelected] = React.useState([]);
    useEffect(() => {
       
        if(defaultValue.length > 0 && defaultValue.length === options.length - 1){
            //because default value don't have check all
            setListSelected(options);
        }
        else {
            setListSelected(defaultValue);
        }  
    }, [defaultValue]);
    
    const handleChangeCustom = (e, opt) => {
        //logic checkbox duoi cung page
        const hasChecboxAll = opt.map((item) => item.value).includes('all');
        const hasChecboxAllSelect = listSelected.map((item) => item.value).includes('all');
        if(type === 'stage'){
            const stages = [...stageFileds];
            if(!hasChecboxAll && hasChecboxAllSelect 
            ){ 
                setListSelected([]);
                stages[position].steps[positionStep].atrributes[
                    positionAttribute
                ].value_ids = [];
            
                setStageFileds(stages);
            } else if (opt.length === options.length -1 
            && !hasChecboxAllSelect && !hasChecboxAll) { 
                stages[position].steps[positionStep].atrributes[
                    positionAttribute
                ].value_ids = options.filter(item => 
                    item.value !== 'all').map(item => item.id);
                setStageFileds(stages);
                return setListSelected(options);
           
            } else if(!hasChecboxAllSelect && hasChecboxAll){
                stages[position].steps[positionStep].atrributes[
                    positionAttribute
                ].value_ids = options.filter(item => 
                    item.value !== 'all').map(item => item.id);
                setStageFileds(stages);
                return setListSelected(options);
        
            } 
            else if(listSelected.length === options.length  && hasChecboxAllSelect && hasChecboxAll){
           
                const filterAll = opt.filter(item => item.value !== 'all');
                stages[position].steps[positionStep].atrributes[
                    positionAttribute
                ].value_ids = filterAll.map(item => item.id);
                setStageFileds(stages);

                return setListSelected(filterAll);
            } else {
           
                stages[position].steps[positionStep].atrributes[
                    positionAttribute
                ].value_ids = opt.map(item => item.id);
                setStageFileds(stages);
                return setListSelected(opt);
            }
        }else {
            let selected = [...selectFields];
            if(!hasChecboxAll && hasChecboxAllSelect 
            ){ 
                setListSelected([]);
                selected[index].value_ids = [];
                setSelectFields(selected);
            } else if (opt.length === options.length -1 
            && !hasChecboxAllSelect && !hasChecboxAll) { 
                selected[index].value_ids = options.filter(item => 
                    item.value !== 'all').map(item => item.id);
                setSelectFields(selected);
                return setListSelected(options);
           
            } else if(!hasChecboxAllSelect && hasChecboxAll){
                selected[index].value_ids = options.filter(item => 
                    item.value !== 'all').map(item => item.id);
                setSelectFields(selected);
                return setListSelected(options);
        
            } 
            else if(listSelected.length === options.length  && hasChecboxAllSelect && hasChecboxAll){
                const filterAll = opt.filter(item => item.value !== 'all');
                selected[index].value_ids = filterAll.map(item => item.id);
                setSelectFields(selected);

                return setListSelected(filterAll);
            } else {
                selected[index].value_ids = opt.map(item => item.id);
                setSelectFields(selected);
                return setListSelected(opt);
            }
        }
       
    };
    return (
        <CustomAutoSelect
            multiple
            limitTags={2}
            id="checkboxes"
            options={options} //sort alphabet
            disableCloseOnSelect
            onChange={(e, opt) => {
                handleChangeCustom(e, opt);
            }}
            defaultValue={defaultValue}
            value={listSelected}
            openOnFocus={true}
            renderTags={(tagValue, getTagProps) => { 
                return(
                //  type === 'stage' ? 
                //     <span style={{padding: '4px 8px'}}>(+{listSelected.length})</span> :
                <Typography
                    style={{
                        padding: '0px 8px',
                        width: '100%',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis'
                    }}>
                    {listSelected[0].title}&nbsp;{listSelected.length > 1 ? `(+${listSelected.length -1})` : ''} </Typography>
                )
            }
            }
            getOptionSelected={(option, value) => option.id === value.id}
            getOptionLabel={(option) => option.title}
            renderOption={(option, state)  => {
                const isChecked = listSelected
                    .map((item) => item.id)
                    .includes(option.value);
                return (
                    <React.Fragment>
                        <Checkbox
                            style={{ marginRight: 8 }}
                            checked={state.selected || isChecked }
                        />
                        {option.title}
                    </React.Fragment>
                    
                );
            }}
            popupIcon={<ExpandMoreOutlinedIcon sx={{ color: 'hsl(0, 0%, 80%);' }} />}
            renderInput={(params) => (
                <TextField
                    {...params}
                    variant="outlined"
                   
                />
            )}
            noOptionsText={'Không tìm thấy kết quả'}
        />
    );
}


// phân biệt select attribute on tab "giai đoạn" và tab: 'Thông tin chung' là type,
//  type = "stage" => giai đoạn
//logic select box, tương ứng với từng if trong handleChangeCustom
// case 1 : Box all đã được click và click lần 2 bỏ check all
// case 2 : không click all, và nếu box check có length == length của options
// // -> box all được checked
// //ví dụ: options: 10, click 9 option -> box all sex được tích
// case 3: box all chưa được check (checked: false) => và click (checked: true)
// case 4: box all đã được check và tich box khác ngoài box all (bỏ tích)
// //-> box all có checked: false 
// case 5: tick box bat ki ngoai all