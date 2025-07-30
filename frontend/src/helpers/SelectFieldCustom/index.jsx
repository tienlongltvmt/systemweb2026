import React from 'react';
import { FormControl ,Select ,FormHelperText ,InputLabel} from '@material-ui/core';

import { colors } from '@constants/colors';
import useStyles from './styles';

const SelectFieldCustom = (props) => {
    const classes = useStyles();
    const {
        label, disabled, length, error, isDisable, require, validateSearch, data,style,
        // key,
    } = props;
    
    const isError = Boolean(error);
    const customStyles = {
        control: (provided, state) => ({
            ...provided,
            height: 36,
            minHeight: 36,
            borderRadius: 10,
            borderColor: "#D8D8D8 !important",
            boxShadow: "none !important",
            "&:hover": {
                border: '1px solid #D8D8D8'
            }
        }),
        menu: (provided, state) => ({
            ...provided,
            border: '1px solid #D8D8D8',
            borderRadius: 5,
        }),
        option: (base, state) => ({
            ...base,
            backgroundColor: state.isSelected ? "rgba(25, 118, 210, 0.08)" : "white",
            cursor: "pointer",
            "&:hover": {
                backgroundColor: "rgba(0, 0, 0, 0.04)"
            },
            color: '#000000'
        }),
        menuPortal: (base) => ({ ...base, zIndex: 9999 }),
        menu: (provided, state) => ({
            ...provided,
            marginTop: 0,
            zIndex: 9999,
        }),
    };
    const customOnTableStyles = {
        ...customStyles,
        control: (provided, state) => ({
            ...provided,
            background: disabled ? colors.gray : colors.white,
            borderColor: (isError) ? colors.pink : colors.white,
            marginTop: (isError) ? '10px' : '0px',
            minHeight: '31px',
            height: '31px',
            boxShadow: state.isFocused ? 0 : 0,
            '& focus': {
                borderColor: colors.blue,
            },
            '&:hover': {
                borderColor: colors.blue,
            },
        }),
        dropdownIndicator: (provided, state) => ({
            ...provided,
            display: state.isFocused ? 'flex' : 'none',
        }),
        indicatorSeparator: (provided, state) => ({
            ...provided,
            display: state.isFocused ? 'flex' : 'none',
        }),
        clearIndicator: (provided, state) => ({
            ...provided,
            display: (state.isFocused) ? 'flex' : 'none',
        }),
        placeholder: (provided, state) => ({
            ...provided,
            fontStyle: 'italic',
            display: state.isFocused ? 'flex' : 'none',
            maxWidth: 'calc(100% - 8px)',
            overflow: 'hidden',
            position: 'absolute',
            textOverFlow: 'ellipsis',
            whiteSpace: 'nowrap',
        }),
        menuPortal: (base) => ({ ...base, zIndex: 9999 }),
    };

    return (
        <FormControl variant="outlined" className={classes.formControl}
            style={{
                width: length == 2 ? '46%' :
                    (length == 3 ? '32%' : '18%'), height: 40
            }}
        >
            <InputLabel htmlFor="filled-age-native-simple"
                margin='dense'
                style={{
                    fontSize:14,
                    textAlign: 'center', display: 'flex', alignSelf: 'center', padding: 0
                }}>{label}</InputLabel>
            <Select
                native
                // key={key}
                label={label}
                inputProps={{
                    id: 'outlined-age-native-simple',
                }}
                className={classes.selectField}
            >
                <option aria-label="None" value={null} />
                {data && Array.isArray(data) &&
                    data.map((item, index) => (<option value={item?.value} key={index}>{item?.label}</option>)
                    )
                }
            </Select>
        </FormControl>
    );
};
export default SelectFieldCustom;