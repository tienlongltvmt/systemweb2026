import React,{useState} from 'react';
import {Grid,TextField,InputAdornment,Button, Typography} from '@material-ui/core';
import { icons } from '@assets/index';
import { colors } from '@constants/colors';

import useStyle from './styles';

const InputSearchComponent = (props) => {
    const {handleSearch,length,placeholder, iconCustom, onChangeSearch} = props;
    const [textSearch,setTextSearch] = useState('');
    const classes = useStyle();

    return (
        <Grid style={{display:'flex'}} className={classes.containerSearch}>
            <TextField 
                // variant='outlined'
                
                placeholder={placeholder}
                className={classes.containerSearch}
                onChange={(e)=>handleSearch(e?.target?.value)}
                InputProps={{
                    disableUnderline:true,
                    className: classes.search,
                    startAdornment: (
                        <InputAdornment position="end"
                            className={classes.iconLeft}
                        >
                            <img className={classes.searchIcon} src={iconCustom || icons.inputSearch}
                                style={{cursor:'pointer'}}
                            />
                        </InputAdornment>
                    ),
                }} />
        </Grid>
    );
};

export default InputSearchComponent;
