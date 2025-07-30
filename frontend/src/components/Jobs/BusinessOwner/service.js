const { axiosBodyToAPI } = require('@services/axiosServices');

export const getSystemOwner = (payload) => {
    return axiosBodyToAPI(
        'POST',
        process.env.SYSTEMZ_URL_API + '/api/v1/iss/crms/systemOwner/getAll',
        payload
    );
};

export const modifySystemOwner = (payload) => {
    return axiosBodyToAPI(
        'POST',
        process.env.SYSTEMZ_URL_API + '/api/v1/iss/crms/systemOwner/save',
        payload
    );
};

export const getUnitOwners = (payload) => {
    return axiosBodyToAPI(
        'POST',
        process.env.URL_API + '/v2/common/hr.department/get_contact_department_list',
        payload
    );
};
export const getOwners = (payload) => {
    return axiosBodyToAPI(
        'GET',
        process.env.SYSTEMZ_URL_API + '/api/v1/iss/crms/employee/getOwners',
        payload
    );
};
export const getProjects = (payload) => {
    return axiosBodyToAPI(
        'GET',
        process.env.SYSTEMZ_URL_API + '/api/v1/iss/crms/systemOwner/getProjects',
        payload
    );
};

export const getAllUserInfo = (payload) => {
    return axiosBodyToAPI(
        'GET',
        process.env.SYSTEMZ_URL_API + '/api/v1/cos/authorization/users/user-info',
        payload
    );
};
