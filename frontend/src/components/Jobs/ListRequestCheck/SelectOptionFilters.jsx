import icons from '@assets/icon';
import React from 'react';
import { Popover } from '@material-ui/core';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import { Checkbox } from '@material-ui/core';
import { useTranslation } from 'react-i18next';

const SelectOptionFilters = (props) => {
    const { checked, setChecked, filterOptions = [] ,children} = props;
    const [anchorEl, setAnchorEl] = React.useState(null);
    const {t} = useTranslation();
    const handleClick = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    const open = Boolean(anchorEl);
    const id = open ? 'filter-job' : undefined;

    return (
        <>
            <div onClick={handleClick}>
                {children}
            </div>
            <Popover
                id={id}
                open={open}
                anchorEl={anchorEl}
                onClose={handleClose}
                anchorOrigin={{
                    vertical: 'bottom',
                    horizontal: 'left',
                }}
            >
                <Options checked={checked} setChecked={setChecked} filterOptions={filterOptions}/>
            </Popover>
        </>
    );
};

export default SelectOptionFilters;

const Options = (props) => {
    const { checked, setChecked ,filterOptions} = props;
    const {t} = useTranslation();
    const handleToggle = (value) => () => {
        const currentIndex = checked.indexOf(value);
        const newChecked = [...checked];

        if (currentIndex === -1) {
            newChecked.push(value);
        } else {
            newChecked.splice(currentIndex, 1);
        }

        setChecked(newChecked);
    };
    return (
        <List sx={{ width: '100%', maxWidth: 360 }}>
            {filterOptions
                .filter((val) => val.sticky !== true)
                .map((value) => {
                    const labelId = `checkbox-list-label-${value.id}`;

                    return (
                        <ListItem key={value.id} disablePadding>
                            <ListItemButton role={undefined} onClick={handleToggle(value.id)} dense>
                                <ListItemIcon>
                                    <Checkbox
                                        edge="start"
                                        checked={checked.indexOf(value.id) !== -1}
                                        tabIndex={-1}
                                        disableRipple
                                        inputProps={{ 'aria-labelledby': labelId }}
                                        sx={{
                                            '& .MuiSvgIcon-root': { fontSize: 24 },
                                            color: '#B3B3B3',
                                            '&.Mui-checked': {
                                                color: '#4F4F4F',
                                            },
                                            '& .MuiCheckbox-indeterminate': {
                                                color: '#4F4F4F !important',
                                                background: '#4F4F4F !important',
                                            },
                                        }}
                                    />
                                </ListItemIcon>
                                <ListItemText id={labelId} primary={t(value.title || value.label)} />
                            </ListItemButton>
                        </ListItem>
                    );
                })}
        </List>
    );
};
