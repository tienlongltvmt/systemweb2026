import React from 'react';

import { Autocomplete } from '@material-ui/lab';
import { withStyles } from '@material-ui/styles';
import {
    Box, FormControl, Typography, 
    FormHelperText,TextField,Chip
} from '@material-ui/core';
import {colors} from '@constants/colors';
import useStyles from './styles';
import { icons } from '@assets/index';

export default function MultiSelect(props) {
    const {title,isDisableFullWidth,error,name,id,control,defaultValue,
        isDisable,onchange ,length,limitTags,
        dataSelect} = props;
    const isError = Boolean(error);
    const classes = useStyles();
    // const {
    //     field: { ref, ...inputProps },
    //     fieldState: { invalid, isTouched, isDirty },
    //     formState: { touchedFields, dirtyFields }
    // } = useController({
    //     name,
    //     control,
    // });
    const handleChangeMultieValue = (event, newValue) => {
        onchange(newValue);
      };
    const CustomAutocomplete = withStyles({
        tag: {
            backgroundColor:colors?.smokeWhite,
            height: 26,
            padding: 0,
            alignItems: 'center',
            textAlign: 'center',
            justifyContent:'center',
            position: 'relative',
            zIndex: 0,
            borderRadius: 0,
            '& .MuiChip-label': {
                color: colors?.black,
                padding: 0,
            },
            '& .MuiChip-deleteIcon': {
                paddingLeft:50,
            },
            '&:after': {
                
            }
        }
    })(Autocomplete);
    
    return (
        <>
            <FormControl
                className={classes.formControl}
                fullWidth={!isDisableFullWidth}
                style={{width:`${97/length}%`}}
            >
                <Box className={classes.formContainer}>
                    <CustomAutocomplete
                        multiple
                        id={id}
                        limitTags={limitTags ? limitTags : 2 }
                        InputProps={{readOnly: true, }}
                        name={name}
                        onChange={handleChangeMultieValue}
                        defaultValue={defaultValue}
                        options={dataSelect}
                        disabled={isDisable}
                        getOptionLabel={(option) => option.title}
                        filterSelectedOptions
                        className={classes.blockInput}
                        renderInput={(params) => (
                            <TextField
                                {...params}
                                variant="outlined"
                                label={title}
                                className={classes.textInputStyle}
                            />
                        )}
                        renderTags={(tagValue, getTagProps) => {
                            return tagValue.map((option, index) => (
                                <MyChip {...getTagProps({ index })} index={index}
                                    label={option.title} />
                            ));
                        }}
                        // inputRef={ref}
                    />
                    <FormHelperText className={classes.textErrorForm}>
                        {error||false}
                    </FormHelperText>
                </Box>
            </FormControl>
        </>
    );
};


const MyChip = (props) => {
    const{index} = props;
    const classes = useStyles();
    return (
        <Chip
            key={index}
            // size="small"
            // deleteIcon={<img style={{ width: 19, height: 19,marginLeft:10,zIndex:1 }} src={icons?.closeIcon2}/>}
            deleteIcon={<p style={{ width: 19, height: 19,color:'black'}} >X</p>}
            style={{
                height: 26,
                backgroundColor:  colors?.smokeWhite,
                marginTop: 5, paddingLeft: 5,
            }}
            {...props}
        />
    );
};