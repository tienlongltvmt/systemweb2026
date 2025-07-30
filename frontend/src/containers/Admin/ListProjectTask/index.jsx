import * as React from 'react';
import ListProjectTaskComponent from '@components/Admin/ListProjectTask';
import { getUserInfoAruze } from '@commons/storage';
import { withRouter, useHistory, useParams } from 'react-router';
import { connect,useSelector,useDispatch } from 'react-redux';
import {bindActionCreators, compose,} from 'redux';
import * as projectActions from '@services/actions/project';

function ListProjectTask(props) {
    const {projectActionCreators} = props;
    const userInfoAruze = getUserInfoAruze();
    const defaultFilter = {
        limit: 10, 
        page: 1,
        total: 0
    };
    const [filter, setFilter] = React.useState(defaultFilter);
    const [currentTaskId, setCurrentTaskId] = React.useState(null);

    const [pagination, setPagination] = React.useState(defaultFilter);
    let dataListProjectTask =  useSelector(state=>state?.project?.dataListProjectTask) || [];
    let dataProjectTask =  useSelector(state=>state?.project?.dataProjectTask) || [];
    let totalProjectTask =  useSelector(state=>state?.project?.totalListProjectTask) || 0;
    let statusProject =  useSelector(state=>state?.project?.status);

    const history =useHistory();
    const taskId = useParams();

    const getData = () => {
        if (_.isEmpty(taskId?.id) || !_.isInteger(Number(taskId?.id))) {
            history.goBack();
        } else {
            projectActionCreators.getListProjectTask({
                login: userInfoAruze?.login,
                project_id: Number(taskId.id),
                limit: pagination.limit, 
                page: currentTaskId !== taskId?.id ? 1 : pagination.page,
            });
        }
    };

    const handleChangeFilter = (key, page) => {
        if (key === 'page' && String(page) !== String(pagination.page) ) {
            setFilter({...filter, page: page});
            setPagination({...pagination, page: page});
        }
    };

    React.useEffect(() => {
        getData();
    }, [filter, taskId]);
    
    const {isGetListProjectTask} = statusProject;
    React.useEffect(() => {
        if (isGetListProjectTask) {
            setCurrentTaskId(taskId?.id);
            setPagination({...pagination, total: totalProjectTask});
        }
    }, [statusProject]);
    return(
        <ListProjectTaskComponent 
            dataListProjectTask={dataListProjectTask}
            filter={filter}
            pagination={pagination}
            handleChangeFilter={handleChangeFilter}
            dataProjectTask={dataProjectTask}
        />
    );
}
const mapStateToProps = (state) => ({

});
const mapDispatchToProps = (dispatch) => ({
    projectActionCreators: bindActionCreators(projectActions, dispatch),
});
const withConnect = connect(mapStateToProps, mapDispatchToProps);

export default compose(
    withRouter,
    withConnect,
)(ListProjectTask);