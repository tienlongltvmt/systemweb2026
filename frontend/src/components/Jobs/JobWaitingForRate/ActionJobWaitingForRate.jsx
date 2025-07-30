import icons from "@assets/icon";
import ButtonOutLine from "@commons/Button/ButtomOutline";
import ButtonIcon from "@commons/Button/ButtonIcon";
import { handleSetListColumnChecked } from "@constants/shared";
import { Box, Checkbox, Grid } from '@material-ui/core';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Popover from '@mui/material/Popover';
import React from "react";
import { useTranslation } from "react-i18next";
import { columns } from './colums';
import useStyles from './styles';

const ActionJobWaitingForRate = props => {
    const { checkedColumns, setCheckedColumns } = props;
    const classes = useStyles();
    const { t } = useTranslation();
    /////////////////////////////////////////////////Popover bộ lọc
    const [anchorEl, setAnchorEl] = React.useState(null);
    const handleClick = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    const open = Boolean(anchorEl);
    const id = open ? 'colums-job' : undefined;

    const Options = props => {
        const { checked, setChecked } = props;
        const handleToggle = (value) => () => {
            const currentIndex = checked.indexOf(value);
            const newChecked = [...checked];
            const property = 'waiting-for-rating'
            if (currentIndex === -1) {
                newChecked.push(value);
            } else {
                newChecked.splice(currentIndex, 1);
            }
            handleSetListColumnChecked(newChecked,property)
            setChecked(newChecked);
        };
        return (
            <List sx={{ width: '100%', maxWidth: 360, }}>
                {columns.filter(val => val.sticky !== true).map((value) => {
                    const labelId = `checkbox-list-label-${value.id}`;

                    return (
                        <ListItem
                            key={value.id}
                            disablePadding
                        >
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
                                <ListItemText id={labelId} primary={t(value.title)} />
                            </ListItemButton>
                        </ListItem>
                    );
                })}
            </List>
        )
    }
    ////////////////////////////////////////

    return (
        <Box style={{ display: 'flex', justifyContent: 'space-between' }}>
            <Box>
            </Box>
            <Box>
                <Grid container className={classes.container}>
                    {/* <ButtonIcon
                        iconSvg={icons.iconCollapse}
                        titleTooltip='Hiển thị dạng dòng'></ButtonIcon> */}
                    <ButtonOutLine
                        onClick={handleClick}
                        style={{ fontWeight: 500, fontSize: '14px' }}
                        title={t('hien_thi_cot')} />
                </Grid>
            </Box>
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
                <Options checked={checkedColumns} setChecked={setCheckedColumns} />
            </Popover>
        </Box>
    )
}

export default ActionJobWaitingForRate;