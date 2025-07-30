import ButtonOutLine from '@commons/Button/ButtomOutline';
import ButtonContainer from '@commons/Button/ButtonContainer';
import { Box, Grid } from '@material-ui/core';
import React from 'react';
import useStyles from './styles';
import { columns } from './colums';
import SelectOptionFilters from './SelectOptionFilters';
import ButtonBase from '../ButtonBase';
import DiaLogActive from './DialogActive';
import DialogUnActive from './DialogUnActive';
import { useHistory } from 'react-router';
import { PATH_ROUTE } from '@constants/pathRoute';

const Action = (props) => {
    const { handExportExcell, loadingExportExcell, checkedColumns, setCheckedColumns, selected, setSelected, actionSearchProject } = props;
    const classes = useStyles();
    const history = useHistory();
    const onGoCreate = () => {
        history.push(PATH_ROUTE.newProject)
    };
    return (
        <Box style={{ display: 'flex', justifyContent: 'space-between' }}>
            <Box style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <Box>
                    <ButtonBase title="Tạo mới" onClick={onGoCreate} />
                </Box>
                <Box>
                    <ButtonContainer
                        isLoading={loadingExportExcell}
                        onClick={handExportExcell}
                        style={{ backgroundColor: '#D8D8D8', width: 150, color: '#D8D8D8', fontWeight: 500, fontSize: '14px' }}
                        title="Xuất file excel"
                    />
                </Box>
                <DiaLogActive selected={selected} reset={actionSearchProject} setSelected={setSelected} />
                <DialogUnActive selected={selected} reset={actionSearchProject} setSelected={setSelected} />
            </Box>

            <Box>
                <Grid container className={classes.container}>
                    <SelectOptionFilters checked={checkedColumns} setChecked={setCheckedColumns} filterOptions={columns}>
                        <ButtonOutLine style={{ fontWeight: 500, fontSize: '14px' }} title="Hiển thị cột" />
                    </SelectOptionFilters>
                </Grid>
            </Box>
        </Box>
    );
};

export default Action;
