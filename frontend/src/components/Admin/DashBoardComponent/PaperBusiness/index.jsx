import * as React from 'react';
import {
    Box, Card,
    CardContent, Grid, Typography
} from '@material-ui/core';
import PageComponent from '@helpers/PageComponent';
import SelectField from '@helpers/SelectFieldDashBoard';
import RangeDate from '@helpers/RangeDate';
import useStyles from './styles';
import {dataTime} from '@constants/utils';

function PaperBusiness(props) {
    const {title,children,fontSize,fontWeight,showButtonHeader,marginTop,width,data,defaultFirstTime,dataDefalt,
        onChangeRageDate} = props;
    const classes = useStyles();
    return (
        <div style={{marginTop: marginTop || 0,width: width ? width : '100%'}}>
            <div className={classes.headerPaperStyles}>
                <Typography 
                    className={classes.stylesTitle}
                    style={{fontSize:fontSize,fontWeight:fontWeight}}
                >
                    {title}
                </Typography>
                {
                    showButtonHeader && 
                        <SelectField 
                            data={data || dataTime}
                            className={classes.selectStyles}
                            widthElement = {200}
                            handleOnChange={onChangeRageDate}
                            defaultValue={dataDefalt ? dataDefalt : defaultFirstTime?.date_type}
                            hiddenClear={true}
                        />
                }
            </div>
            <div>
                {children}
            </div>
        </div>
    );
}
export default PaperBusiness;