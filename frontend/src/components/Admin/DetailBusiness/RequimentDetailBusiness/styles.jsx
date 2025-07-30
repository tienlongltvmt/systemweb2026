import { makeStyles } from '@material-ui/core/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
    root: {
        padding: '0px 20px'
    },
    titleBoxRight:{
        height: 28,
        width: 100,
        border:'1px solid #007FFF',
        borderRadius: 4,
        float:'right'
    },
    groupButtonTitleRight:{
        padding:'6px 0px',
        textAlign:'center',
        display:'flex',
        justifyContent:'center'
    },
    boxRight:{
        marginLeft: 16
    },
    groupFlex:{
        display:'flex'
    },
    titleFile:{
        fontSize: 12,
        fontWeight: 400,
        color: '#333333',
        marginRight: 16
    },
    timeFile:{
        fontSize: 12,
        fontWeight: 400,
        color:'#999999',
        display: 'flex'
    },
    nameAccount:{
        fontWeight: 400,
        fontSize: 12,
        color: '#999999',
        marginLeft: 6
    },
    iconAccount:{
        borderRadius: '50%',
        backgroundColor: '#C4C4C4',
        width: 34,
        height: 34
    },
    boxLeft:{
        marginTop: 15,
        marginLeft: 14,
        borderRadius: '50%',
        height: 52,
        width: 52,
        backgroundColor:'white',
        border: '1px solid #CCCCCC '
    },
    boxRightAction:{
        marginLeft: 13,
        paddingTop: 21,
        width:'100%'
    },
    iconFolder:{
        marginLeft: 11,
        marginTop: 11
    },
    title:{
        display:'flex'
    },
    buttonGroup:{
        display: 'flex',
        marginLeft: 11,
        backgroundColor:'#2ED361',
        borderRadius: 3,
        width: 75,
        height: 17
    },
    contentButtonGroup:{
        display:'flex',
        paddingTop: 3,
        paddingLeft:6
     
    },
    subTitle:{
        fontWeight:400,
        fontSize: 14,
        color: '#000000',
    
    },
    titleButton:{
        fontSize: 10,
        fontWeight: 400,
        color:'#FFFFFF',
    },
    iconTick:{
        marginLeft: 3,
        paddingBottom: 2,
        paddingLeft: 5
    },
    description:{
        marginTop: 4
    },
    itemDescription:{
        display:'flex',
    },
    titleLeft:{
        marginLeft: 9,
        color: '#999999',
        fontWeight: 400,
        fontSize: 14

    },
    colorPrimary: {
        backgroundColor: '#CECECE',
    },
    barColorPrimary: {
        backgroundColor: '#007FFF !important',
    },
    boxProcessSecond:{
        backgroundColor: '#FFFFFF',
        border: '1px solid #CCCCCC',
        borderRadius: 5,
        height: 82,
        display:'flex',
        marginTop: 15
    },
    checkedCustom: {
        '& .MuiTypography-body1': {
            fontSize: 14,
            fontWeight: 400,
            color: colors?.black
        },
    },
    listItem:{
        paddingLeft:5,
        borderWidth:0,
        borderBottomWidth:1,
        borderColor:colors?.lightWhite,
        borderStyle:'solid'
    }

}));