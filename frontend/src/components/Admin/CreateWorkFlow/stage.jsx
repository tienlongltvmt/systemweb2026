import SelectFieldDefault from '@helpers/SelectFieldDefault';
import { Box, Grid, Typography } from '@material-ui/core';
import React, { memo } from 'react';
import useStyles from './stageStyles';
import * as _ from 'lodash';
import IconButton from '@material-ui/core/IconButton';
import RemoveIcon from '@material-ui/icons/Remove';
import AddIcon from '@material-ui/icons/Add';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import validate from './validate';
import { useSelector } from 'react-redux';
import TableStep from './table';
import { getUserInfoAruze } from '@services/actions/user';

const StageComponent = (props) => {
  // hook form
  const {
    isSearching,
    handleChangeAttributeSelect,
    onChangeSearch,
    onChangeCategory,
    listConvertDataSearchCategory,
    listConvertDataSearchDepartment,
    listConvertDepartmentByServiceId,
    listConvertSearchDepartmentInStage,
    handleClickAssignDepartment,
    listNewAttributeConvert,
    listNewAttribute,
    convertAttribute,
    defaultStage,
    stageFileds,
    setStageFileds,
    selectFields,
    setParamSearchStage,
    setSelectFields,
    transferId,
    getValues,
    setValue,
    errors,
    control,
    type,
    setType,
    setTab,
    register
  } = props;
  const userInfoAruze = getUserInfoAruze();

  // stageValue
  const classes = useStyles();
  const listStages = useSelector((s) => s?.workFlow?.listStage);

  const conVertListStage = !_.isEmpty(listStages)
    ? listStages.DATA.map((item) => {
        return {
          id: item.id,
          label: item.name,
          value: item.id,
        };
      })
    : [];

  const handleChangeStage = (index, event) => {
    const stage = [...stageFileds];
    stage[index] = { ...stage[index], stage: { ...event } };
    setParamSearchStage({
      login:userInfoAruze.login,
      data:{
        keyword:''
      }
    })
    setStageFileds(stage);
  };

  const handleAddFieldsStage = () => {
    setStageFileds([...stageFileds, defaultStage]);
    setValue('stage', null);
  };

  const handleDeleteFiledsStage = (id) => {
    const list = [...stageFileds];

    list.splice(
      list.findIndex((item) => item.stage.id === id),
      1
    );
    setStageFileds(list);
  };

  var selectedStage = [];
  selectedStage =
    Array.isArray(stageFileds) &&
    stageFileds.length > 0 &&
    stageFileds.map((e) => e.stage.id);

  const lastListStageOptions =
    (Array.isArray(conVertListStage) &&
      conVertListStage.length > 0 &&
      conVertListStage.filter(
        (item) => selectedStage.indexOf(item.id) === -1
      )) ||
    [];

  return (
    <>
      <Box
        className={classes.containerBox}
        handleChangeAttributeSelect={handleChangeAttributeSelect}
      >
        {Array.isArray(stageFileds) &&
          stageFileds.length > 0 &&
          stageFileds.map((item, index) => {
            const isLastFileds = index === stageFileds.length - 1;

            return (
              <>
                {!isLastFileds ? (
                  <div>
                    <div style={{ padding: '20px 0' }}>
                      <Box style={{ display: 'flex', alignItems: 'center' }}>
                        <Typography
                          style={{
                            fontSize: 24,
                            lineHeight: '26px',
                            fontWeight: 'bold',
                            textTransform: 'uppercase',
                          }}
                        >
                          Giai Đoạn {index + 1}: {item?.stage?.label}
                        </Typography>
                        <IconButton
                          style={{
                            width: 24,
                            height: 24,
                            borderRadius: '50%',
                            marginLeft: 10,
                            background: '#C4C4C4',
                          }}
                        >
                          <RemoveIcon
                            onClick={() =>
                              handleDeleteFiledsStage(item?.stage?.id)
                            }
                          />
                        </IconButton>
                      </Box>
                    </div>
                    <TableStep
                      selectFields={selectFields}
                      setSelectFields={setSelectFields}
                      getValues={getValues}
                      dataRows={item.steps}
                      data={item}
                      position={index}
                      setValue={setValue}
                      stageFileds={stageFileds}
                      setStageFileds={setStageFileds}
                      onChangeCategory={onChangeCategory}
                      onChangeSearch={onChangeSearch}
                      register={register}
                      control={control}
                      listNewAttribute={listNewAttribute}
                      listNewAttributeConvert={listNewAttributeConvert}
                      convertAttribute={convertAttribute}
                      listConvertDataSearchCategory={
                        listConvertDataSearchCategory
                      }
                      listConvertDataSearchDepartment={
                        listConvertDataSearchDepartment
                      }
                      listConvertDepartmentByServiceId={
                        listConvertDepartmentByServiceId
                      }
                      handleClickAssignDepartment={handleClickAssignDepartment}
                      isSearching={isSearching}
                      listConvertSearchDepartmentInStage={listConvertSearchDepartmentInStage}
                      transferId={transferId}
                      errors={errors}
                      type={type}
                      setType={setType}
                      setTab={setTab}
                    />
                  </div>
                ) : (
                  <Grid
                    className={classes.stepPlus}
                    md={4}
                    xs={8}
                    key={`${item.stage_id}-${index}`}
                  >
                    <SelectFieldDefault
                      isNoLabel={false}
                      handleChange={(event) => handleChangeStage(index, event)}
                      control={control}
                      dataOption={lastListStageOptions}
                      // isSearching={isSearching}
                      onChangeSearch={_.debounce(onChangeSearch, 100)}
                      label={`Giai đoạn ${index + 1}`}
                      name={`stage-${index}`}
                      menuPosition="fixed"
                    />
                    {item.stage && item.stage.id !== '' && (
                      <div className={classes.divIcon}>
                        <Box
                          className={classes.boxIcon}
                          onClick={handleAddFieldsStage}
                        >
                          <IconButton>
                            <AddIcon />
                          </IconButton>
                        </Box>
                      </div>
                    )}
                  </Grid>
                )}
              </>
            );
          })}
      </Box>
    </>
  );
};

export default memo(StageComponent);
