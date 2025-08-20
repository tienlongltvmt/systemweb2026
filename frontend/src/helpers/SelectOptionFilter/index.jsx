import React,{useState} from 'react';
import {Popover, Button, Checkbox,
    Typography, ListItemIcon, ListItem, 
    List, ListItemText,} from '@material-ui/core';
import useStyles from './styles';
import {colors} from '@constants/colors';
import {icons} from '@assets/index';
import { ButtonActions } from '@helpers/index';

function SelectOptionFilter(props) {
    const {
        dataOptions, checkListItem = [], handleChooseOptions,
        isShowColumn,isDisable,isShowGroupBy,isShowIconFilter
    } = props;
    const classes = useStyles();
    const [anchorEl, setAnchorEl] = useState(null);

    const handleClick = (event) => {
      handleChooseOptions(dataOptions[dataOptions.length - 1]);
      handleChooseOptions(dataOptions[dataOptions.length - 2]);
        setAnchorEl(event.currentTarget);
    };
    const handleClose = () => {
        setAnchorEl(null);
    };

    const open = Boolean(anchorEl);
    const id = open ? 'simple-popover' : undefined;
    return (
        <div style={{display:'flex',alignItems:'center'}}>
            {isShowColumn
                &&
                <Button 
                    disabled={isDisable}
                    style={styles?.buttonAction}
                    onClick={handleClick}>
                    <Typography 
                        style={styles?.titleShowStyles}
                    >
                        Hiển thị cột
                    </Typography>
                    <img style={{width:10,height:6}} src={icons?.arrowDown}/>
                </Button>
            }
            {
                isShowIconFilter &&
                <div className={classes.boxFilter} onClick={handleClick}>
                    <p className={classes.textFilter}>Tìm kiếm nâng cao</p>
                    <img src={icons?.altArrowDown} width={20} height={20} />
                </div>
            }
            
            {
                isShowGroupBy &&
                <Button 
                    disabled={isDisable}
                    style={styles?.buttonAction}
                    onClick={handleClick}>
                    <Typography 
                        style={styles?.titleShowStyles}
                    >
                        Nhóm lại
                    </Typography>
                    <img style={{width:10,height:6}} src={icons?.arrowDown}/>
                </Button>
            }
            <Popover
                id={id}
                open={open}
                anchorEl={anchorEl}
                onClose={handleClose}
                anchorOrigin={{
                    vertical: 'bottom',
                    horizontal: 'center',
                }}
                transformOrigin={{
                    vertical: 'top',
                    horizontal: 'center',
                }}
            >
                <List className={classes.root}>
                    {dataOptions&& Array.isArray(dataOptions) && dataOptions.map((value, index) => {
                        const labelId = `checkbox-list-label-${value}`;
                        return (
                            <React.Fragment>
                                {
                                    <ListItem key={index} role={undefined} 
                                        dense button onClick={handleChooseOptions(value)}
                                        className={classes.listItem}>
                                        <ListItemIcon>
                                            <Checkbox
                                                edge="end"
                                                icon={<CheckBox />}
                                                checkedIcon={<CheckedBox />}
                                                checked={checkListItem.findIndex((item => item?.key == value?.key)) !== -1}
                                                tabIndex={1}
                                                disableRipple
                                                inputProps={{ 'aria-labelledby': labelId }}
                                            />
                                        </ListItemIcon>
                                        <ListItemText className={classes.listText} 
                                            id={labelId} primary={`${value?.label ? value?.label : value?.title ? value?.title : ''}`} />
                                    </ListItem>
                                }
                            </React.Fragment> );
                    })}
                </List>
            </Popover>
        </div>
    );
    
}
export default SelectOptionFilter;


const CheckBox = () => {
    return (
        <Button style={styles?.btnCheckbox}>
        </Button>
    );
};

const CheckedBox = () => {
    return (
        <Button style={styles?.btnCheckbox}>
            <img style={{width:10,height:8}} src={icons?.checkedBox}/>
        </Button>
    );
};
const styles = {
    buttonAction: {
        backgroundColor: colors?.white,
        width: 112, height: 32,
        marginLeft: 16,
        borderRadius: '5px',
        borderWidth: '1px', borderColor: colors?.borderGray,
        borderStyle: 'solid',
        alignItems: 'center',
        justifyContent:'space-around'
    },
    iconStyle: {
        width:20,height:20,
    },
    titleShowStyles: {
        fontSize: 14, fontWeight: '400',
        color: colors?.black,
        padding:0
    },
    btnCheckbox:{
        minWidth:18,
        width: 18, height: 18,
        borderRadius: 5, borderWidth: 1,
        borderColor: colors?.borderGray,borderStyle:'solid'
    }  
};