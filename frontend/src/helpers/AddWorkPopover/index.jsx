import React,{useState} from 'react';
import {Popover,  ListItemIcon, ListItem, List, ListItemText,IconButton,Box} from '@material-ui/core';
import useStyles from './styles';
import {colors} from '@constants/colors';
import {icons} from '@assets/index';
import { ButtonActions } from '@helpers/index';
import iconDown from '@assets/icon/Down.svg';
import {convertDateTimeByTimezone} from '@commons/utils';

function AddWorkPopover(props) {
    const {dataOptions,showButtonDown,handleChangePage,number} = props;
    const classes = useStyles();
    const [anchorEl, setAnchorEl] = useState(null);
    
    const handleClick = (event) => {
        setAnchorEl(event.currentTarget);
    };
    const handleClose = () => {
        setAnchorEl(null);
    };
    const ChangePage= (event) => {
        handleChangePage(event);
    };
    const open = Boolean(anchorEl);
    const id = open ? 'simple-popover' : undefined;
    return (
        <div>
            {
                showButtonDown ? 
                    <IconButton
                        edge="end"
                        aria-label="account of current user"
                        aria-haspopup="true"
                        // className={classes.iconInHeader}
                        onClick={handleClick}
                        color="inherit"
                    >
                        <img src={iconDown}/>
                    </IconButton> :  
                    <ButtonActions 
                        style={styles?.buttonAdd}
                        titleStyles={styles.titleStyles}
                        iconStyle={styles.iconAdd}
                        iconSvg={icons.addWork} title="Tạo mới công việc"
                        onClick={handleClick}
                    />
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
                        const dateLocal = convertDateTimeByTimezone(value?.date,'YYYY/MM/DD');
                        const labelId = `checkbox-list-label-${value}`;
                        return (
                            <ListItem key={index} role={undefined} 
                                dense button onClick={()=>ChangePage(value?.link)}
                                className={classes.listItem}>
                                {value?.icon && <img className={classes.iconFilter} src={value?.icon}/>}
                                <ListItemText className={classes.listText} 
                                    id={labelId} primary={`${value?.text}`} />
                                <ListItemText className={classes.listText} 
                                    id={labelId} primary={`${dateLocal}`} />
                                {/* <Box>
                                    <Box>
                                        {value?.text}
                                    </Box>
                                    <Box>
                                        {dateLocal}
                                    </Box>
                                </Box> */}
                            </ListItem>
                        );
                    })}
                </List>
            </Popover>
        </div>
    );
    
}
export default AddWorkPopover;

const styles = {
    buttonAction: {
        backgroundColor: colors?.white,
        width: 131, height: 40,
        marginLeft: 65,
        borderRadius: '5px',
        borderWidth: '1px', 
        borderColor: colors?.borderGray,
        borderStyle: 'solid',
        alignItems: 'center',
        justifyContent:'flex-start'
    },
    iconStyle: {
        width:20,height:20,
    },
    titleShowStyles: {
        fontSize: 14, fontWeight: '500',
        color: colors?.black,
        padding:0
    },
    buttonAdd: {
        width: 188,
        height:40,
        backgroundColor: colors?.lightYellow,
        padding: 0, paddingLeft: 4,
        borderRadius:5,
        alignItems: 'center',
        justifyContent:'flex-start'
    },
    titleStyles: {
        fontSize: 14, fontWeight: '500',
        color: colors?.white,
        padding:0
    },
    iconAdd: {
        width: 24, height: 24,
    }
};