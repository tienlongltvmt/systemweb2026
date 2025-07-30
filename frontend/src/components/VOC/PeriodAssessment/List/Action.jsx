import ButtonOutLine from '@commons/Button/ButtomOutline';
import ButtonContainer from '@commons/Button/ButtonContainer';
import { Box, Checkbox } from '@material-ui/core';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Popover from '@mui/material/Popover';
import React from 'react';
import { columns } from './colums';
import DialogPeriod from './DialogPeriod';
import useStyles from './styles';
import { handleSetListColumnChecked } from '@constants/shared';
import { useTranslation } from 'react-i18next';

const Action = (props) => {
    const { checkedColumns, setCheckedColumns, setReload } = props;
    const classes = useStyles();
    const { t } = useTranslation();
    /////////////////////////////////////////////////Popover bộ lọc
    const [anchorEl, setAnchorEl] = React.useState(null);
    const [openCreate, setOpenCreate] = React.useState(false);
    const handleClick = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    const open = Boolean(anchorEl);
    const id = open ? 'colums-job' : undefined;

    const Options = (props) => {
        const { checked, setChecked } = props;
        const handleToggle = (value) => () => {
            const currentIndex = checked.indexOf(value);
            const newChecked = [...checked];

            if (currentIndex === -1) {
                newChecked.push(value);
            } else {
                newChecked.splice(currentIndex, 1);
            }

            handleSetListColumnChecked(newChecked);
            setChecked(newChecked);
        };
        return (
            <List sx={{ width: '100%', maxWidth: 360 }}>
                {columns
                    .filter((val) => val.sticky !== true)
                    .map((value) => {
                        const labelId = `checkbox-list-label-${value.id}`;

                        return (
                            <ListItem key={value.id} disablePadding>
                                <ListItemButton
                                    role={undefined}
                                    onClick={handleToggle(value.id)}
                                    dense
                                >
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
        );
    };
    ////////////////////////////////////////

    return (
        <Box style={{ display: 'flex', justifyContent: 'space-between' }}>
            <ButtonContainer
                title={t('tao_moi')}
                style={{
                    background: '#D8D8D8',
                    height: 36,
                    width: 150,
                    outline: 'none',
                    border: 'none',
                    borderRadius: 10,
                    padding: '10px 16px',
                    margin: '4px 0',
                }}
                onClick={() => setOpenCreate(true)}
            />
            <ButtonOutLine
                onClick={handleClick}
                style={{ fontWeight: 500, fontSize: '14px' }}
                title={t('hien_thi_cot')}
            />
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
            <DialogPeriod
                open={openCreate}
                setOpen={setOpenCreate}
                setReload={setReload}
                title={t('tao_moi_ky_danh_gia')}
            />
        </Box>
    );
};

export default Action;
