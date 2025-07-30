import * as personnelActions from '@actions/personnel';
import { useEffect, useState } from 'react';
import { shallowEqual, useDispatch, useSelector } from 'react-redux';

function useGetStaff(props) {
    const { isCall } = props
    const [data, setData] = useState([]);
    const dispatch = useDispatch();
    const dataListUser = useSelector((state) => (state.personnel.dataListPersonnel), shallowEqual);
    useEffect(() => {
        if (_.isEmpty(dataListUser) && isCall) {
            dispatch(personnelActions.getListPersonnel({
                limit:10,
                page:1
            }));
        } else {
            setData(dataListUser);
        }
    }, [dataListUser,isCall]);
    return {
        listStaff: data,
    };
}

export { useGetStaff };
