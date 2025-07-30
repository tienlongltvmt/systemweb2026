import SelectFieldSearch from '@commons/SelectFieldSearch';
import TextFieldDefault from '@commons/TextFieldDefault';
import { Box, CircularProgress, Typography } from '@material-ui/core';
import React from 'react';
import TreeOrganization from '../TreeOrganization';
import useStyles from './styles';
import * as _ from 'lodash';
import InputSearchComponent from '@commons/InputSearchComponent';
import ButtonContainer from '@commons/Button/ButtonContainer';
import IconEmojiRating from '@assets/IconEmojiRating';
import { useParams } from 'react-router';
import { useTranslation } from 'react-i18next';

const GroupRanking = (props) => {
    const {
        handleChangeValue,
        control,
        listCategory,
        dataSubmit,
        // newGroupRanking,
        // handleChangeNewGroup,
        // orgLevelOption,
        handleGetOrgLevel,
        treeView,
        handleGetTreeView,
        dataSearchTreeView,
        // handleGetSearchTreeView,
        handleChangeSearchTree,
        clickSearchTree,
        isLoadingTree,
        department,
        departments,
        departmentOrigins,
        setDepartment,
        isSearching,
        setValueTextSearchDepartment,
        isDisable,
    } = props;
    const classes = useStyles();
    const { id } = useParams();
    const { t } = useTranslation();
    // const userInfo = getUserInfoAruze();
    // const [listSearchOrg, setListSearchOrg] = useState(null);
    const handleEditValue = (name, value, position) => {
        const currentData = { ...dataSubmit };

        if (name === 'deleteFileds') {
            currentData.group_ranking.splice(position, 1);
            handleChangeValue('group_ranking', currentData.group_ranking);
            return;
        }
        const newData = currentData?.group_ranking.map((item, index) => {
            if (index === position) {
                return {
                    ...item,
                    [name]: value,
                    org_department_id: name === 'category_id' ? item?.org_department_id : null,
                };
            }
            return item;
        });
        if (name === 'category_id') {
            handleGetTreeView(dataSubmit?.period_id?.id, newData, value?.id);
        }
        handleChangeValue('group_ranking', newData);
    };
    // tạm thời ẩn đi
    // const onChangeSearchOrg = _.debounce((keyword, value) => {
    //     if (!_.isEmpty(keyword)) {
    //         handleGetOrgSearchLevel(keyword, value);
    //     }
    //     if (_.isEmpty(keyword)) {
    //         setListSearchOrg(null);
    //     }
    // }, 700);
    // const handleGetOrgSearchLevel = async (keyword, value) => {
    //     const payload = {
    //         data: {
    //             login: userInfo?.login,
    //             params: {
    //                 page: 1,
    //                 limit: 20,
    //                 keyword: keyword,
    //                 category: value ?? '',
    //             },
    //         },
    //         key: 'hr.department',
    //         method: 'get_parent_departments_by_category',
    //     };
    //     const response = await commonApi(payload);
    //     if (response?.data?.result?.RESULT === 'SUCCESS') {
    //         const data = convertDataList(response?.data?.result?.DATA.records);

    //         setListSearchOrg(data);
    //     }
    // };
    const onClickClone = (item) => {
        if (dataSubmit?.group_assessment?.length > 0) {
            dataSubmit?.group_assessment.push(item);
            handleChangeValue('group_assessment', dataSubmit.group_assessment, 'clone');
        }
    };
    return (
        <Box className={classes.GroupRanking} id='group_ranking'>
            {dataSubmit?.group_ranking?.length > 0
                ? dataSubmit?.group_ranking?.map((item, index) => {
                      const dataTree =
                          item?.category_id?.id && !id && !isDisable
                              ? treeView[`${item?.category_id?.id}`]
                              : treeView['default'];

                      const dataTreeWithSearch = !_.isEmpty(
                          dataSearchTreeView[`tree-search-ranking-${index}`]
                      )
                          ? dataSearchTreeView[`tree-search-ranking-${index}`]
                          : dataTree;
                      return (
                          <Box className={classes.root}>
                              {!id && (
                                  <Box className={classes.boxAction}>
                                      {dataSubmit?.group_ranking?.length > 1 && (
                                          <img
                                              onClick={() =>
                                                  handleEditValue('deleteFileds', _, index)
                                              }
                                              src={IconEmojiRating.TrashGroup}
                                              style={{ cursor: 'pointer' }}
                                          />
                                      )}
                                      {item?.name && item?.code && (
                                          <img
                                              onClick={() => onClickClone(item, 'ranking')}
                                              src={IconEmojiRating.CopyGroup}
                                              style={{ cursor: 'pointer' }}
                                          />
                                      )}
                                  </Box>
                              )}
                              <Box className={classes.boxField}>
                                  <Box style={{ minWidth: 260 }}>
                                      <TextFieldDefault
                                          require
                                          name={`code-${index}-ranking`}
                                          control={control}
                                          title={t('ma_nhom')}
                                          placeholder={t('nhap_ma')}
                                          value={item?.code}
                                          handleOnChange={(name, value) =>
                                              handleEditValue('code', value, index)
                                          }
                                          error={_.get(item?.errors, `code-${index}-ranking`, '')}
                                          disabled={isDisable}
                                      />
                                  </Box>
                                  <Box style={{ minWidth: 260 }}>
                                      <TextFieldDefault
                                          require
                                          name={`name-${index}-ranking`}
                                          control={control}
                                          title={t('ten_nhom')}
                                          placeholder={t('nhap_ten')}
                                          value={item?.name}
                                          handleOnChange={(name, value) =>
                                              handleEditValue('name', value, index)
                                          }
                                          error={_.get(item?.errors, `name-${index}-ranking`, '')}
                                          disabled={isDisable}
                                      />
                                  </Box>
                                  <Box style={{ minWidth: 260 }}>
                                      <SelectFieldSearch
                                          name={`category_id-${index}-ranking`}
                                          control={control}
                                          label={t('lop_danh_gia')}
                                          placeholder={t('lop_danh_gia')}
                                          dataOption={listCategory}
                                          handleChange={(value) =>
                                              handleEditValue('category_id', value, index)
                                          }
                                          require
                                          value={item?.category_id}
                                          menuPosition='fixed'
                                          isDisable={
                                              !isDisable ||
                                              (dataSubmit?.period_id?.id && !isDisable)
                                                  ? false
                                                  : true
                                          }
                                          error={_.get(
                                              item?.errors,
                                              `category_id-${index}-ranking`,
                                              ''
                                          )}
                                          styles={{
                                              control: (provided, state) => ({
                                                  ...provided,
                                                  minHeight: 36,
                                                  borderRadius: 10,
                                                  borderColor: _.get(
                                                      item?.errors,
                                                      `category_id-${index}-ranking`,
                                                      ''
                                                  )
                                                      ? '#F64E60'
                                                      : '#D8D8D8 !important',
                                                  boxShadow: 'none !important',
                                                  cursor: 'pointer',
                                                  '&:hover': {
                                                      border: '1px solid #D8D8D8',
                                                  },
                                              }),
                                          }}
                                      />
                                  </Box>
                                  {/* tạm thời ẩn đi */}
                                  {/* <Box style={{ minWidth: 260 }}>
                                      <SelectFieldSearch
                                          name={`org_department_id-${index}-ranking`}
                                          control={control}
                                          label="Org level"
                                          placeholder="Chọn org level"
                                          dataOption={listSearchOrg ? listSearchOrg : orgLevelOption[item?.category_id?.id]}
                                          onChangeSearch={(params) => onChangeSearchOrg(params.inputValue, item?.category_id?.id)}
                                          handleChange={(value) => handleEditValue('org_department_id', value, index)}
                                          value={item?.org_department_id}
                                          menuPosition="fixed"
                                          isDisable={true}
                                      />
                                  </Box> */}
                              </Box>
                              <Box className={classes.boxOrganization}>
                                  <Box className={classes.headOrganization}>
                                      <Typography className={classes.title}>
                                          {t('so_do_co_cau_to_chuc')}
                                      </Typography>
                                      {dataTreeWithSearch && (
                                          <Box style={{ display: 'flex', gap: 8 }}>
                                              <Box width={220}>
                                                  <SelectFieldSearch
                                                      name='department'
                                                      error=''
                                                      control={control}
                                                      label={t('don_vi')}
                                                      placeholder={t('chon_don_vi')}
                                                      value={item?.department_search ?? null}
                                                      setValue={(value) =>
                                                          handleEditValue(
                                                              'department_search',
                                                              value,
                                                              index
                                                          )
                                                      }
                                                      dataOption={
                                                          isSearching
                                                              ? departments
                                                              : departmentOrigins
                                                      }
                                                      isNoLabel={true}
                                                      onChangeSearch={(value) =>
                                                          setValueTextSearchDepartment(
                                                              value?.inputValue || ''
                                                          )
                                                      }
                                                  />
                                              </Box>
                                              <ButtonContainer
                                                  title={t('tim_kiem')}
                                                  onClick={() =>
                                                      clickSearchTree(
                                                          index,
                                                          'ranking',
                                                          item?.category_id?.id
                                                      )
                                                  }
                                                  style={{
                                                      background: ' #007FFF',
                                                      borderRadius: 10,
                                                      width: 140,
                                                  }}
                                              />
                                          </Box>
                                      )}
                                  </Box>
                                  {isLoadingTree && (
                                      <div
                                          style={{
                                              display: 'flex',
                                              alignItems: 'center',
                                              height: 150,
                                              justifyContent: 'center',
                                          }}
                                      >
                                          <CircularProgress />
                                      </div>
                                  )}
                                  {dataSubmit?.period_id && !isLoadingTree && (
                                      <TreeOrganization
                                          select_ids={item?.department_ids}
                                          dataTree={dataTreeWithSearch}
                                          handleEditValue={handleEditValue}
                                          position={index}
                                          type='ranking'
                                          expand={item?.checked}
                                          isDisable={isDisable}
                                      />
                                  )}
                              </Box>
                          </Box>
                      );
                  })
                : null}
        </Box>
    );
};

export default GroupRanking;
