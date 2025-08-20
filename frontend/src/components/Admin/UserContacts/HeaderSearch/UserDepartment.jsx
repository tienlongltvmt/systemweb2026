import { getUserInfoAruze } from '@commons/storage';
import { Box } from '@material-ui/core';
import React, { useEffect, useState } from 'react';

function UserDepartment(props) {
    const { dataFilter, setDataFilter, handlerApiCommon, setValue, setChangeDepartment, reset } = props;
    const userInfo = getUserInfoAruze();
    const [objDepartment, setObjDepartment] = useState(null);
    useEffect(() => {
        if(userInfo){
            const defaultDepartment = {
                id: userInfo.department_id,
                label: userInfo.department_code && userInfo.department_name
                    ? `[${userInfo.department_code}]-${userInfo.department_name}`
                    : userInfo.department_name,
                value: userInfo.department_id,
            };
            setObjDepartment(defaultDepartment);
            setValue('department_id', defaultDepartment);
        }
    }, []);

    const handleClick = (department) => {
        handleReset(department);

        const newDepartment = department && department.id ? department : null;

        const payload = {
            ...dataFilter,
            data: {
                ...dataFilter.data,
                params: {
                    ...dataFilter.data.params,
                    filter_conditions: {
                        department_id: newDepartment ? newDepartment.id : '',
                        job_id: '',
                    },
                    page: 1,
                    limit: 12
                },
            },
        };

        setDataFilter(payload);
        handlerApiCommon(payload);

        setValue('department_id', newDepartment);
        setObjDepartment(newDepartment);
        setChangeDepartment(newDepartment);
    };

    const handleReset = (department) => {
        if (department) {
            reset({
                keyword: '',
                department_id: department,
                job_id: '',
            });
        } else {
            reset({
                keyword: '',
                department_id: '',
                job_id: '',
            });
        }
    };

    const tabs = [
        {
            id: userInfo?.department_id,
            label: userInfo?.department_name || 'Phòng ban của tôi',
            value: {
                id: userInfo?.department_id,
                label: userInfo?.department_name,
                value: userInfo?.department_id,
            },
        },
        {
            id: 'all',
            label: 'Tất cả nhân sự',
            value: null,
        },
    ];

    return (
        <Box display="flex" flexWrap="wrap">
            {tabs.map((tab) => {
                const isActive =
                    (objDepartment && tab.value && objDepartment.id === tab.value.id) ||
                    (!objDepartment && tab.value === null);

                return (
                    <Box
                        key={tab.id}
                        style={isActive ? styles.tabActive : styles.tab}
                        onClick={() => handleClick(tab.value)}
                    >
                        {tab.label}
                        {isActive && <span style={styles.underline}></span>}
                    </Box>
                );
            })}
        </Box>
    );
}
const styles = {
    tab: {
        padding: '10px 0',
        marginRight: 24,
        fontSize: 16,
        fontWeight: 500,
        color: '#555',
        cursor: 'pointer',
        position: 'relative',
    },
    tabActive: {
        padding: '10px 0',
        marginRight: 24,
        fontSize: 16,
        fontWeight: 600,
        color: '#000',
        cursor: 'pointer',
        position: 'relative',
    },
    underline: {
        content: '""',
        position: 'absolute',
        left: '50%',
        bottom: 5,
        transform: 'translateX(-50%)',
        width: '50%',
        height: 2,
        backgroundColor: '#2068F6',
        borderRadius: 1,
    },
};
export default UserDepartment;
