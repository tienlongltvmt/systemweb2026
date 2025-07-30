import React from 'react';
import { colors } from '@constants/colors';
import { Box, Button, Grid, FormHelperText, RadioGroup, Radio, FormControlLabel  } from '@material-ui/core';
import useStyles from './styles';
import { compose } from 'redux';
import { memo } from 'react';
import greySearchIcon from '@assets/icon/greySearchIcon.svg';
import DialogComponent from '@helpers/DialogComponent';
import { icons } from '@assets/index';
import {InputSearchComponent} from '@helpers';
import { connect, useDispatch, useSelector, shallowEqual} from 'react-redux';
import { useForm } from 'react-hook-form';
import {TextFieldDefault, LoadingHelper} from '@helpers/index';
import { yupResolver } from '@hookform/resolvers/yup';
import * as _ from 'lodash';
import validate from './validate';
import { getUserInfoAruze } from '@commons/storage';
import * as workActions from '@actions/work';
import {images} from '@assets/index';
import * as searchActions from '@actions/search';
import {useGetStaff} from './useGetStaff';
import { useParams } from 'react-router';


function InviteRatingHelper (props) {
    const classes = useStyles();
    const {openDialog, content, icon, onClick, onCloseDialog, request_id } = props;
    const dispatch = useDispatch();
    const { listStaff } = useGetStaff({isCall:openDialog});
    const [selectUser , setSelectUser] = React.useState('');
    const [paramsSearch, setParamsSearch] = React.useState(null);
    const [isListUser, setIsListUser] = React.useState(true);
    const [isSearching, setIsSearching] = React.useState(false);
    
    const userInfoAruze = getUserInfoAruze();
    const workStatus = useSelector((state) => (state.work.status), shallowEqual);
    const dataWaitRate = useSelector((state) => (state.work.dataWaitRate), shallowEqual);
    const dataSearch = useSelector(state => state.search.dataStaffSearch);
    const statusSearch = useSelector(state => state.search.status);

    const firstList = listStaff.slice(0, 10);
    const selectItem = (val) => {
        setSelectUser(val);
        setValue('employee_id', val);
        clearErrors('employee_id');
    };

    const defaultFilter = {
        login: userInfoAruze.login ,
        modelName: 'user',
        key_word: '',
        limit: 10,
        page: 1
    };

    const [filter, setFilter] = React.useState(defaultFilter);
    const [page, setPage] = React.useState(1);
    const [currentList, setCurrentList] = React.useState([]);

    const {values, formState: { errors  }, handleSubmit, control ,watch,
        register,reset, methods, getValues, setValue, clearErrors, setError
    } = useForm({
        resolver: yupResolver(validate)
    });

    React.useEffect(() => {
        setValue('employee_id', '');
    }, []);
 
    React.useEffect(() => {
        const {isSearchUser} = statusSearch;
        if (isSearchUser) {
            setIsSearching(false);
            setCurrentList(currentList.concat(dataSearch || []));
        }
    }, [statusSearch]);
    const { id } = useParams()
    const onClickInviteRate = (data) => {
        if ((data?.employee_id) && (id)) {
            dispatch(workActions.inviteRateTask({
                login: userInfoAruze.login,
                request_id: +id,
                user_id: data?.employee_id
            }));
            return;
        }
        if (!request_id) {
            setError('request_id', {
                type: 'manual',
                message: 'Chưa lấy ID công việc',
            });
            return;
        }
    };

    React.useEffect(() => {
        const {isInviteRateTask} = workStatus;
        if (isInviteRateTask) {
            setSelectUser('');
            setValue('employee_id', '');
            onCloseDialog();
            // dispatch(workActions.resetWork());
        }
    }, [workStatus]);

    const handleOnSearch = (data) => {
        if (!_.isEmpty(data) && !_.isEqual(paramsSearch, _.trim(data))) {
            setIsListUser(false);
            setIsSearching(true);
            setCurrentList([]);
            setPage(1);

            setParamsSearch(_.trim(data));
            setFilter({
                ...defaultFilter,
                key_word: _.trim(data)}
            );
            dispatch(searchActions.searchStaff({
                ...defaultFilter,
                key_word: _.trim(data),
            }));
        }
        if (_.isEmpty(data)) {
            setIsListUser(true);
            setIsSearching(false);
        }
    };

    React.useEffect(() => {
        if (page !== 1 && !isListUser) {
            dispatch(searchActions.searchStaff({
                ...filter,
                page: page
            }));
        }
    }, [page]);

    const {isLoading} = workStatus;

    // Attach the scroll listener to the div
    const onScroll = e => {
        if ((e.target.scrollTop) > (350 * page) && !isListUser) {
            setPage(page + 1);
        }
    };
 
    return (
        <>  
            <LoadingHelper 
                openDialog={openDialog && isLoading}
            />
            <DialogComponent
                openDialog={openDialog}
                dialogTitle="Mời đánh giá"
                onCloseDialog={onCloseDialog}
                onClickSave={onClickInviteRate}
                actionOnlySave
                handleSubmit={handleSubmit}
                bottomRightTitle='Mời đánh giá'
                componentChild={
                    <>
                        <Box style={{textAlign: 'center'}}>
                            <FormHelperText className={classes.textErrorForm}>
                                {_.get(errors, 'employee_id.message', '')}
                                {_.get(errors, 'request_id.message', '')}
                            </FormHelperText>
                        </Box>
                    </>
                }

            > 
            
                <Box>
                    {/* <Grid container className={classes.blockSearch}> */}
                    {/* <Grid item md={12} xs={12}>
                        </Grid> */}
                    <Grid item md={12} xs={12} className={classes.blockInviteRate} onScroll={onScroll}>
                        <Box className={classes.boxMargin}>
                            <InputSearchComponent 
                                widthCustom={'100%'}
                                iconCustom={greySearchIcon}
                                placeholder='Nhập nội dung tìm kiếm'
                                onChangeSearch={_.debounce(handleOnSearch, 100)}
                            />
                        </Box>
                        <Box className={classes.listStaff}>
                            {
                                 
                                !_.isEmpty(currentList) ? currentList.map((user, index) => (
                                    <StaffForm 
                                        value={user?.id}
                                        key={index}
                                        avatar={user?.avatar_url}
                                        name={user?.name}
                                        departmentName={user?.department_name}
                                        positionName={user?.employee_role}
                                        selectUser={selectUser}
                                        selectItem={selectItem}
                                            
                                    />
                                )) : (
                                    isListUser ? (
                                        firstList.map((user, index) => (
                                            <StaffForm 
                                                value={user?.id}
                                                key={index}
                                                avatar={user?.avatar_url}
                                                name={user?.name}
                                                departmentName={user?.department_name}
                                                positionName={user?.employee_role}
                                                selectUser={selectUser}
                                                selectItem={selectItem}
                                                    
                                            />
                                        )))
                                        : (
                                            <Box 
                                                textAlign={'center'}
                                                color={'#000000'}
                                                fontSize={14}
                                            >{isSearching ? 'Đang tìm kiếm' : 'Không có kết quả'}</Box>
                                        )
                                )
                                    
                                
                            }
                            
                        </Box>
                    </Grid>
                    {/* </Grid> */}
                </Box>
            </DialogComponent>
        </>
    );
}

const StaffForm = (props) => {
    const classes = useStyles();
    const {avatar,name,departmentName,positionName, value, selectItem, selectUser } = props;
    return (
        <Box className={classes.staffInfo}>
            <Box display='flex'>
                <img className={classes.imgAvatar} src={ avatar ? `data:image/jpeg;base64, ${avatar}` : images?.avatarDefault} />
                <div className={classes.formInfoStaff}>
                    <Box className={classes.txtNameStaff}>{name}</Box>
                    <Box className={classes.txtDepartmentName}>
                        {`${departmentName}` + `${_.isEmpty(positionName) ? '' : ` - ${positionName}` }` }
                    </Box>
                </div>
            </Box>
            <RadioGroup aria-label="gender" name="gender1" >
                <FormControlLabel
                    className={classes.checkedCustom}
                    onClick={(val) => selectItem(val.target.value)}
                    checked={_.isEqual(selectUser, String(value))}
                    control={
                        <Radio
                            icon={<img className={classes.checkCircleIcon} src={icons?.checkIcon}/>}
                            checkedIcon={
                                <img className={classes.checkCircleIcon} 
                                    src={icons?.checkedIcon}/>
                            }
                            value={value}
                        />
                    }
                />
            </RadioGroup>
           
        </Box>
    );
};
export default compose(
    memo,
)(InviteRatingHelper);