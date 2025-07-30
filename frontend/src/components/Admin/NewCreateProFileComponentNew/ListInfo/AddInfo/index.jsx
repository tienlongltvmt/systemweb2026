import React, { memo } from 'react';
import { Box, Grid } from '@material-ui/core';
import * as _ from 'lodash';
import useStyles from './styles';
import { TextFieldDefault } from '@helpers/';
import { useParams } from 'react-router';
 const AddInfo = (props) => {
    const classes = useStyles();
    const { control ,isDisabled,setChangeDataCustom,setValue } = props

    const { id } = useParams()

    const handleOnChangePartner = (e, val) => {
      setValue('partner_name', val)
      setChangeDataCustom('partner_name', val)
    }

    const handleOnChangeContractDepartment = (e, val) => {
      setValue('contract_department_sign', val)
      setChangeDataCustom('contract_department_sign', val)
    }

    const handleOnChangeNote = (e, val) => {
      setValue('note', val)
      setChangeDataCustom('note', val)
    }

    return (
        <Box className={classes.root}>
        <Grid md={4} xs={12}>
          <Box className={classes.boxSelectFiled}>
            <TextFieldDefault
              isNoLabel={false}
              title="Đối Tác"
              placeholder="Đối tác"
              control={control}
              name="partner_name"
              handleOnChange={handleOnChangePartner}
              maxLength={250}
              disabled={!!isDisabled && id}
            />
          </Box>
        </Grid>
        <Grid md={4} xs={12}>
          <Box className={classes.boxSelectFiled}>
            <TextFieldDefault
              isNoLabel={false}
              title="Đơn vị ký hợp đồng"
              placeholder="Đơn vị ký hợp đồng"
              control={control}
              name="contract_department_sign"
              handleOnChange={handleOnChangeContractDepartment}
              maxLength={250}
              disabled={!!isDisabled && id}
            />
          </Box>
        </Grid>
        <Grid md={4} xs={12}>
          <Box className={classes.boxSelectFiled}>
            <TextFieldDefault
              isNoLabel={false}
              title="Ghi chú"
              placeholder="Ghi chú"
              control={control}
              name="note"
              maxLength={250}
              handleOnChange={handleOnChangeNote}
              disabled={!!isDisabled && id}
            />
          </Box>
        </Grid>
        </Box>
    )
}
export default memo(AddInfo)