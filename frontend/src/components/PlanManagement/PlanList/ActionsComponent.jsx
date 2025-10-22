import React from 'react';

import { Box } from '@material-ui/core';
import PopupPlanningPeriod from './PopupPlanningPeriod';
import icons from '@assets/icon';
import { useHistory } from 'react-router-dom';
import ButtonIconText from '@commons/Button/ButtomIconText';
import ButtonContainer from '@commons/Button/ButtonContainer';
import useToggle from '@newCommon/useToggle';
import { addPlanAction } from '@services/actions/planList';
import { useDispatch } from 'react-redux';
import { PATH_ROUTE } from '@constants/pathRoute';
import { COMPONENT_TYPE } from '../constant';
import { getUserInfoAruze } from '@commons/storage';
import { toastFail } from '@commons/utils';
import { isInvalidDate, isMonthYearInPast } from '../helper';
import _ from 'lodash';

export default function ActionsComponent(props) {
    const { handExportExcell, handImportExcel } = props;
    const dispatch = useDispatch();
    const userInfo = getUserInfoAruze();
    const history = useHistory();

    const [openApplyMonth, setOpenApplyMonth] = useToggle();

    const handleCreate = _.throttle(({ year, month }) => {
        if (isInvalidDate(Number(month), Number(year))) {
            return toastFail('Tháng/năm không hợp lệ');
        } else if (isMonthYearInPast(Number(month), Number(year))) {
            return toastFail('Tháng/năm không hợp lệ');
        } else {
            const params = {
                login: userInfo.login,
                params: {
                    data: {
                        year,
                        month: String(month),
                        department_id: userInfo?.department_id,
                    },
                },
            };
            const callback = (id) => {
                history.push({
                    pathname: `${PATH_ROUTE.createPlanConfig}/${id}`,
                    state: {
                        componentType: COMPONENT_TYPE.CREATE,
                        planId: id,
                    },
                });
            };

            dispatch(addPlanAction({ params, callback }));
        }
    }, 2000);

    return (
        <>
            <Box className='wrap-plan-actions'>
                <Box className='page-title'>Danh sách kế hoạch</Box>

                <Box className='action-ctrl'>
                    {/* <ButtonIconText
                    onClick={handExportExcell}
                    iconSvg={icons.iconFileXcel}
                    style={{
                        alignTtems: 'center',
                        width: 'unset',
                        height: 'unset',
                        padding: '10px 12px',
                        background: 'transparent'
                    }}
                    styleTitle={{
                        color: '#005FAF',
                        fontSize: '16px',
                        fontWeight: '500',
                        marginLeft: '8px'
                    }}
                    title='Xuất excel'
                /> */}

                    {/* <ButtonIconText
                        onClick={handImportExcel}
                        iconSvg={icons.iconUploadMinimalistic}
                        style={{
                            alignTtems: 'center',
                            width: 'unset',
                            height: 'unset',
                            padding: '9px 24px',
                            background: 'transparent',
                            borderRadius: '50px',
                            border: '1px solid #005FAF',
                        }}
                        styleTitle={{
                            color: '#005FAF',
                            fontSize: '16px',
                            fontWeight: '500',
                            marginLeft: '8px',
                        }}
                        title='Import'
                    /> */}

                    <ButtonContainer
                        onClick={setOpenApplyMonth}
                        styleTitle={{ fontWeight: 500, fontSize: '16px', color: '#fff' }}
                        style={{
                            backgroundColor: '#005FAF',
                            borderRadius: '50px',
                            padding: '10px 24px',
                            height: 'auto',
                        }}
                        title='Thêm mới'
                    />
                </Box>
            </Box>
            <PopupPlanningPeriod
                open={openApplyMonth}
                onClose={setOpenApplyMonth}
                onContinue={handleCreate}
            />
        </>
    );
}
