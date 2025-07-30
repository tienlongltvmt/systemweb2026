import ButtonOutLine from '@commons/Button/ButtomOutline';
import { Box, Grid } from '@material-ui/core';
import React from 'react';
import useStyles from './styles';
import { columns } from './colums';
import Popover from '@mui/material/Popover';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import { Checkbox } from '@material-ui/core';
import { useHistory } from 'react-router';
import { PATH_ROUTE } from '@constants/pathRoute';
import ButtonBase from '@components/MasterData/ButtonBase';
import CreateCategoryAssessment from '../CreateCategoryAssessment';
import { handleSetListColumnChecked } from '@constants/shared';
import { useTranslation } from 'react-i18next';

const ActionList = (props) => {
    const { checkedColumns, setCheckedColumns, handSearch } = props;
    const classes = useStyles();
    const history = useHistory();
    const [openDialog, setOpenDialog] = React.useState(false);
    const { t } = useTranslation();
    /////////////////////////////////////////////////Popover bộ lọc
    const [anchorEl, setAnchorEl] = React.useState(null);
    const handleClick = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    const onClickCreate = () => setOpenDialog(true);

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
    const closeDialog = (action) => {
        setOpenDialog(false);
        if (action) {
            handSearch();
        }
    };
    return (
        <Box style={{ display: 'flex', justifyContent: 'space-between' }}>
            {openDialog && (
                <CreateCategoryAssessment openDialog={openDialog} closeDialog={closeDialog} />
            )}
            <Box>
                <Grid container className={classes.container}>
                    <ButtonBase title={t('tao_moi')} onClick={onClickCreate} />
                </Grid>
            </Box>
            <Box>
                <Grid container className={classes.container}>
                    <ButtonOutLine
                        onClick={handleClick}
                        style={{ fontWeight: 500, fontSize: '14px' }}
                        title={t('hien_thi_cot')}
                    />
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
    );
};

export default ActionList;
