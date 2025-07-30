import React from 'react';
import Button from '@material-ui/core/Button';              
import useStyles from './styles';
import ProcessTextInside from '@helpers/ProcessTextInside';
import avatar from '@assets/images/avatarDefault.png';
import warningStaffs from '@assets/icon/warning.svg';
import { Typography,Box } from '@material-ui/core';
import ShapeOnlyNumber from '@helpers/ShapeOnlyNumber';
import {ResponsiveContainer } from 'recharts';

const BoxStaffs = (props) => {
    const {
        name, department_name,avatar_url,
        count_completed_urgency_request,count_completed_not_urgency_request,
        count_completed_total_request,
        average_attitude_rate,
        average_quality_rate,
        average_progress_rate
    } =props;
    const data = [
        {
            name: 'Khẩn cấp',
            value:count_completed_urgency_request ,
            fill: '#4A90E2' 
        },
        {
            name: 'Không Khẩn cấp', 
            value: count_completed_not_urgency_request ,
            fill: '#C4C4C4' ,
        },
    ];
    const classes = useStyles(); 
    return (
        <div className={classes.staffsContainer}>
            <div className={classes.profileStaffsContainer}>
                <img 
                    src={avatar_url ? 
                        `data:image/jpeg;base64,${avatar_url}`
                        :avatar} 
                    style={{
                        width:60,height:60,borderRadius:'50%'
                    }}/>
                <div className={classes.profileBox}>
                    <Typography className={classes.profileName}>{name}</Typography>
                    <div className={classes.infoContainer}>
                        <Typography className={classes.textIcon}>{department_name}</Typography>
                    </div>
                </div>
            </div>
            <div className={classes.ShapeContainer}>
                <ResponsiveContainer width='40%' display='flex'>
                    <ShapeOnlyNumber 
                        dataChart={data}
                        total={count_completed_total_request}
                    />
                </ResponsiveContainer>  
                <div className={classes.textShape}>   
                    <Typography className={classes.emergencyText}>
                        {count_completed_urgency_request} Khẩn cấp
                    </Typography>
                    <Typography className={classes.normalText}>
                        {count_completed_not_urgency_request} Không khẩn cấp
                    </Typography>
                </div> 
            </div>
            <div className={classes.processContainer}>
                <ProcessTextInside
                    attitudeValue={average_attitude_rate}
                    qualityValue={average_quality_rate}
                    processValue={average_progress_rate}
                />
            </div>
        </div>
    );
};
export default BoxStaffs;