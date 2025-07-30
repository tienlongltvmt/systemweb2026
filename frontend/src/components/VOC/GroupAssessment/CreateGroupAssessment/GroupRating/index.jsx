import SelectFieldSearch from '@commons/SelectFieldSearch';
import { getUserInfoAruze } from '@commons/storage';
import TextFieldDefault from '@commons/TextFieldDefault';
import { convertDataList } from '@constants/shared';
import { Box, Typography } from '@material-ui/core';
import { commonApi } from '@services/apis/common';
import React, { useState } from 'react';
import TreeOrganization from '../TreeOrganization';
import useStyles from './styles';
import * as _ from 'lodash';
import InputSearchComponent from '@commons/InputSearchComponent';
import ButtonContainer from '@commons/Button/ButtonContainer';
import IconEmojiRating from '@assets/IconEmojiRating';
import { useParams } from 'react-router';
import { useTranslation } from 'react-i18next';

const GroupRating = (props) => {
    const {
        handleChangeValue,
        control,
        dataSubmit,
        handleChangeNewGroup,
        // orgLevelOption,
        handleGetOrgLevel,
        treeView,
        handleChangeSearchTree,
        clickSearchTree,
        dataSearchTreeView,
        department,
        departments,
        departmentOrigins,
        setDepartment,
        isSearching,
        setValueTextSearchDepartment,
        isDisable,
    } = props;
    const classes = useStyles();
    const userInfo = getUserInfoAruze();
    const { id } = useParams();
    const { t } = useTranslation();
    const [listSearchOrg, setListSearchOrg] = useState(null);
    const handleEditValue = (name, value, position) => {
        const currentData = { ...dataSubmit };
        if (name === 'category_id') {
            handleGetOrgLevel(value?.id);
            currentData.group_assessment[position].org_department_id = null;
        }
        if (name === 'deleteFileds') {
            currentData.group_assessment.splice(position, 1);
            handleChangeValue('group_assessment', currentData.group_assessment);
            return;
        }
        const newData = currentData?.group_assessment.map((item, index) => {
            if (index === position) {
                return {
                    ...item,
                    [name]: value,
                };
            }
            return item;
        });
        handleChangeValue('group_assessment', newData);
    };

    const onChangeSearchOrg = _.debounce((keyword) => {
        if (!_.isEmpty(keyword)) {
            handleGetOrgSearchLevel(keyword);
        }
        if (_.isEmpty(keyword)) {
            setListSearchOrg(null);
        }
    }, 700);
    const handleGetOrgSearchLevel = async (keyword) => {
        const payload = {
            data: {
                login: userInfo?.login,
                params: {
                    page: 1,
                    limit: 20,
                    keyword: keyword,
                    category: '',
                },
            },
            key: 'hr.department',
            method: 'get_parent_departments_by_category',
        };
        const response = await commonApi(payload);
        if (response?.data?.result?.RESULT === 'SUCCESS') {
            const data = convertDataList(response?.data?.result?.DATA.records);

            setListSearchOrg(data);
        }
    };
    return (
        <Box className={classes.GroupRanking} id='group_rating'>
            {dataSubmit?.group_assessment?.length > 0
                ? dataSubmit?.group_assessment?.map((item, index) => {
                      const dataTreeWithSearch = dataSearchTreeView
                          ? dataSearchTreeView
                          : treeView['default'];
                      return (
                          <Box className={classes.root} id={`rating-${index}`}>
                              {!id && (
                                  <Box className={classes.boxAction}>
                                      {dataSubmit?.group_assessment?.length > 1 && (
                                          <img
                                              onClick={() =>
                                                  handleEditValue('deleteFileds', _, index)
                                              }
                                              src={IconEmojiRating.TrashGroup}
                                              style={{ cursor: 'pointer' }}
                                          />
                                      )}
                                  </Box>
                              )}
                              <Box className={classes.boxField}>
                                  <Box style={{ minWidth: 260 }}>
                                      <TextFieldDefault
                                          require
                                          name={`code-${index}-rating`}
                                          control={control}
                                          title={t('ma_nhom')}
                                          placeholder={t('nhap_ma')}
                                          value={item?.code}
                                          handleOnChange={(name, value) =>
                                              handleEditValue('code', value, index)
                                          }
                                          error={_.get(item?.errors, `code-${index}-rating`, '')}
                                          disabled={isDisable}
                                      />
                                  </Box>
                                  <Box style={{ minWidth: 260 }}>
                                      <TextFieldDefault
                                          require
                                          name={`name-${index}-rating`}
                                          error={_.get(item?.errors, `name-${index}-rating`, '')}
                                          control={control}
                                          title={t('ten_nhom')}
                                          placeholder={t('nhap_ten')}
                                          value={item?.name}
                                          handleOnChange={(name, value) =>
                                              handleEditValue('name', value, index)
                                          }
                                          disabled={isDisable}
                                      />
                                  </Box>
                                  {/* tạm thời ẩn đi */}
                                  {/* <Box style={{ minWidth: 260 }}>
                                      <SelectFieldSearch
                                          name={`org_department_id-${index}-rating`}
                                          control={control}
                                          label="Org level"
                                          placeholder="Chọn org level"
                                          dataOption={listSearchOrg ? listSearchOrg : orgLevelOption['rating']}
                                          onChangeSearch={(params) => onChangeSearchOrg(params.inputValue)}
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
                                                      name='department-rating'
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
                                                  onClick={() => clickSearchTree(index, 'rating')}
                                                  style={{
                                                      background: ' #007FFF',
                                                      borderRadius: 10,
                                                  }}
                                              />
                                          </Box>
                                      )}
                                  </Box>
                                  {dataSubmit?.period_id?.id && (
                                      <TreeOrganization
                                          select_ids={item?.department_ids}
                                          handleChangeNewGroup={handleChangeNewGroup}
                                          dataTree={dataTreeWithSearch}
                                          handleEditValue={handleEditValue}
                                          position={index}
                                          expand={item?.checked}
                                          type='rating'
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

export default GroupRating;
