import SelectFieldSearch from '@commons/SelectFieldSearch';
import { importantOptions, primitiOptions } from '@components/Jobs/JobLookup/FilterJobLookup';
import { Box, Grid } from '@material-ui/core';
import React from 'react';
import useStyles from './styles';

const OtherBlock = (props) => {
    const { dataSubmit, control, setDataSubmit, isEdit } = props;

    const classes = useStyles();
    
    const handleChange = (name,value) => {
        setDataSubmit((data) => {
            return {
                ...data,
                [name]:value
            }
        })
    }
    return (
        <Box className={classes.root}>
            <Grid container spacing={2}>
                <Grid item md={6} xs={12}>
                    <Box className={classes.boxSelect}>
                        <SelectFieldSearch
                            isNoLabel={false}
                            name={`urgency`}
                            control={control}
                            placeholder="Chọn mức độ ưu tiên"
                            label="Mức độ ưu tiên"
                            dataOption={primitiOptions}
                            handleChange={(val) => handleChange('urgency',val)}
                            value={dataSubmit?.urgency}
                            isDisable={!isEdit}
                            menuPosition={'fixed'}
                        />
                    </Box>
                </Grid>
                <Grid item md={6} xs={12}>
                    <Box className={classes.boxSelect}>
                        <SelectFieldSearch
                            isNoLabel={false}
                            name={`impact`}
                            control={control}
                            label="Mức độ quan trọng"
                            placeholder="Chọn mức độ quan trọng"
                            dataOption={importantOptions}
                            handleChange={(val) => handleChange('impact',val)}
                            value={dataSubmit?.impact}
                            isDisable={!isEdit}
                            menuPosition={'fixed'}
                        />
                    </Box>
                </Grid>
            </Grid>
        </Box>
    );
};

export default OtherBlock;
