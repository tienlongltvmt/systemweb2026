import React,{useState, useEffect, useRef} from 'react';
import {ListItem, List, ListItemText,IconButton} from '@material-ui/core';
import useStyles from './styles';
import {colors} from '@constants/colors';
import {icons} from '@assets/index';
import { ButtonActions } from '@helpers/index';
import iconDown from '@assets/icon/Down.svg';
import {convertDateTimeByTimezone} from '@commons/utils';

function AddWorkPopover(props) {
    const {dataOptions,showButtonDown,handleChangePage,number} = props;
    const classes = useStyles();
    const [open, setOpen] = useState(false);
    const dropdownRef = useRef(null);
    const buttonRef = useRef(null);
    
    const handleClick = (event) => {
        setOpen(!open);
    };
    const handleClose = () => {
        setOpen(false);
    };
    const ChangePage= (event) => {
        handleChangePage(event);
        handleClose();
    };
    
    // Handle click outside to close dropdown
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (
                dropdownRef.current &&
                !dropdownRef.current.contains(event.target) &&
                buttonRef.current &&
                !buttonRef.current.contains(event.target)
            ) {
                handleClose();
            }
        };

        if (open) {
            document.addEventListener('mousedown', handleClickOutside);
            // Close on ESC key
            const handleEscKey = (event) => {
                if (event.key === 'Escape') {
                    handleClose();
                }
            };
            document.addEventListener('keydown', handleEscKey);
            
            return () => {
                document.removeEventListener('mousedown', handleClickOutside);
                document.removeEventListener('keydown', handleEscKey);
            };
        }
    }, [open]);
    return (
        <div className={`iconInHeader ${classes.iconInHeader}`}>
            {
                showButtonDown ? 
                    <IconButton
                        ref={buttonRef}
                        edge="end"
                        aria-label="account of current user"
                        aria-haspopup="true"
                        onClick={handleClick}
                        color="inherit"
                    >
                        <img src={iconDown}/>
                    </IconButton> :  
                    <div ref={buttonRef}>
                        <ButtonActions 
                            style={styles?.buttonAdd}
                            titleStyles={styles.titleStyles}
                            iconStyle={styles.iconAdd}
                            iconSvg={icons.addWork} title="Tạo mới công việc"
                            onClick={handleClick}
                        />
                    </div>
            }
            {open && (
                <div ref={dropdownRef} className={classes.dropdown}>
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
                                </ListItem>
                            );
                        })}
                    </List>
                </div>
            )}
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