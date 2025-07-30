import ButtonOutLine from '@commons/Button/ButtomOutline';
import { Box, Grid } from '@material-ui/core';
import React from 'react';
import useStyles from './styles';
import { columns } from './colums';
import SelectOptionFilters from './SelectOptionFilters';
import ButtonBase from '../../MasterData/ButtonBase';
import { useHistory } from 'react-router';
import { PATH_ROUTE } from '@constants/pathRoute';
import { handleSetListColumnChecked } from '@constants/shared';
import { useTranslation } from 'react-i18next';

const Action = (props) => {
    const { checkedColumns, setCheckedColumns } = props;
    const { t } = useTranslation();
    const classes = useStyles();
    const history = useHistory();
    const onGoCreate = () => {
        history.push(PATH_ROUTE.createRequestCheck)
    };

    const handleSetChecked = (value) => {
        handleSetListColumnChecked(value)
        setCheckedColumns(value)
    }
    return (
        <Box style={{ display: 'flex', justifyContent: 'space-between' }}>
            <Box style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <Box>
                    <ButtonBase title={t('tao_moi')} onClick={onGoCreate} />
                </Box>
            </Box>

            <Box>
                <Grid container className={classes.container}>
                    <SelectOptionFilters checked={checkedColumns} setChecked={handleSetChecked} filterOptions={columns}>
                        <ButtonOutLine style={{ fontWeight: 500, fontSize: '14px' }} title={t('hien_thi_cot')}/>
                    </SelectOptionFilters>
                </Grid>
            </Box>
        </Box>
    );
};

export default Action;
