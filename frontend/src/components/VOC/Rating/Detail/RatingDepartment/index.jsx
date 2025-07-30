import icons from '@assets/icon';
import ButtonContainer from '@commons/Button/ButtonContainer';
import { Box, Typography } from '@material-ui/core';
import React, { useState } from 'react';
import EmojiRating from './EmojiRating';
import useStyles from './styles';
import TextareaAutosizeCustom from '@commons/TextFieldArea';
import PointRating, { getValueNote } from './PointRating';
import { LIST_RATING_POINT_FEELING } from './data';
import ListRequestType from './ListRequestType';
import { useTranslation } from 'react-i18next';

const RatingDepartment = (props, ref) => {
    const {
        department,
        control,
        handleOnChangeValue,
        idDepartment,
        listDepartmentRating,
        allowIgnore,
    } = props;
    const classes = useStyles();
    const errorArea = department?.field_error?.[`comment-${department?.target_department_id?.id}`]
        ? { message: department?.field_error?.[`comment-${department?.target_department_id?.id}`] }
        : false;
    const isRequireTextComment =
        (department?.score_attitude >= 1 && department?.score_attitude < 4) ||
        (department?.score_performance >= 1 && department?.score_performance < 4) ||
        (department?.score_quality >= 1 && department?.score_quality < 4) ||
        department?.ignore;
    const { t } = useTranslation();
    return (
        <Box className={classes.rootRatingBox}>
            <div className='view-top'></div>
            <>
                <Box
                    display='flex'
                    justifyContent='space-between'
                    style={{ paddingBottom: 8, borderBottom: '1px solid #DCDCDC' }}
                >
                    <Box className={classes.headerRating}>
                        <Box className={classes.logoRating}>
                            <img src={icons.logoRatingVoc} alt='' width={40} height={40} />
                        </Box>
                        <Box className={classes.boxNameCode}>
                            <Typography className={classes.name}>
                                {department?.target_department_id?.complete_name_org_4 || ''}
                            </Typography>
                            <Typography className={classes.code}>
                                {t('ma_don_vi')}:{' '}
                                <span className={classes.detailCode}>
                                    {department?.target_department_id?.code}
                                </span>
                            </Typography>
                        </Box>
                    </Box>
                    {allowIgnore && !department?.locked && (
                        <ButtonContainer
                            style={styleBtn}
                            title={department?.ignore ? 'Hủy bỏ phiếu trắng' : 'Bỏ phiếu trắng'}
                            onClick={() => handleOnChangeValue(!department?.ignore, 'ignore')}
                        />
                    )}
                </Box>
                <Box className={classes.mainRating}>
                    <Box display='flex' style={{ gap: 32 }}>
                        {LIST_RATING_POINT_FEELING.map((data) => {
                            const value = getValueNote(department?.[data?.name]);
                            const disabled = department?.ignore || department?.locked;
                            return (
                                <>
                                    <Box className={classes.pointRating}>
                                        <PointRating
                                            title={data.title}
                                            name={data.name}
                                            value={department?.[data?.name]}
                                            handleOnChange={handleOnChangeValue}
                                            disabled={disabled}
                                            valueEmoji={value}
                                        />
                                    </Box>
                                </>
                            );
                        })}
                    </Box>
                    {/* <Box marginTop={"20px"}>
                        <Typography
                            style={{
                                fontWeight: 500,
                                fontSize: 14,
                                lineHeight: '20px',
                                color: '#292D32',
                            }}
                        >
                            Điểm trung bình: <span style={{ fontWeight: 400 }}>{showAvgPointRating(department)}</span>
                        </Typography>
                    </Box> */}
                    <Box className={classes.boxField}>
                        <div style={{ fontSize: 14, fontWeight: '700', color: '#292D32' }}>
                            {t('chon_dich_vu_hai_long_nhat_va_hoac_dich_vu_khong_hai_long_nhat')}
                            &nbsp;
                            <span style={{ color: '#F64E60' }}>*</span>
                        </div>
                        <div style={{ fontSize: 12 }}>
                            <i>
                                <u>{t('luu_y')}</u>:{' '}
                                {t('truong_hop_don_vi_khong_co_dvnb')}
                            </i>
                        </div>
                        {/* <div style={{ fontSize: 12 }}>
                            <i>{t('doi_voi_bcm_cttv_phong')}</i>
                        </div> */}
                        <ListRequestType
                            department={department}
                            handleOnChangeValue={handleOnChangeValue}
                            require={!department?.ignore}
                            idDepartment={idDepartment}
                            listDepartmentRating={listDepartmentRating}
                        />
                        {/* {!department?.locked &&  <ButtonContainer style={styleBtn} title="Bỏ phiếu trắng" onClick={()=>handleOnChangeValue(!department?.ignore,'ignore')} />} */}
                        <Box className={classes.boxArea}>
                            <TextareaAutosizeCustom
                                name='comment'
                                error={errorArea}
                                control={control}
                                title={t('ly_do_kien_nghi_khac')}
                                placeholder={t('ghi_chu_cac_y_kien_va_de_xuat')}
                                value={department?.comment ? department?.comment : ''}
                                setValue={(value) => handleOnChangeValue(value, 'comment')}
                                rows={3}
                                isCountLength
                                maxLength={500}
                                disabled={department?.locked}
                                require={isRequireTextComment}
                            />
                        </Box>
                    </Box>
                </Box>
            </>
        </Box>
    );
};

export default RatingDepartment;

const styleBtn = {
    backgroundColor: '#D8D8D8',
    width: 'fit-content',
    height: 36,
    color: '#343434',
    fontWeight: 500,
    fontSize: '14px',
    padding: '8px 16px',
    borderRadius: 8,
};
