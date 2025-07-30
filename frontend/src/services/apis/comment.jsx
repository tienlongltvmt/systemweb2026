import axios from 'axios';
import { axiosBodyToAPI ,axiosFormDataBodyToAPI} from '@services/axiosServices';
import { API_COMMENT_PROJECT, API_CREATE_COMMENT } from '@types/apiEndPoint';


export const createCommentApi = (data) => {
    const {login, request_id, comment,files} = data;
    // eslint-disable-next-line no-undef
    const formDataComment = new FormData();
    formDataComment.append('login', login);
    formDataComment.append('request_id', request_id);
    formDataComment.append('comment', comment);
    for (let i = 0; i < files.length; i++) {
        formDataComment.append('file', files[i]);
    }
    return axiosFormDataBodyToAPI('POST', API_CREATE_COMMENT, formDataComment);
};

export const addCommentProject = (data) => {
    return axiosFormDataBodyToAPI('POST', API_COMMENT_PROJECT, data);
}