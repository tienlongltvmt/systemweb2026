import { makeStyles } from '@material-ui/core/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
    root: {
        width: 460
    },
    reAssignment: {
        width: 460
    },
    fieldsetCustom: {
        border: '1px solid #CCCCCC',
        borderRadius: 20,
        height: 111,
        marginTop: -7
    },
    fieldsetCustomUpload: {
        border: '1px solid #CCCCCC',
        borderRadius: 20,
        height: 47,
        marginTop: -7
    },
    titleLegend: {
        fontSize: 10,
        fontWeight: 400,
        color: '#999999',

    },
    boxMargin: {
        marginBottom: 20,
        marginTop: 10
    },
    boxFile: {
        cursor: 'pointer',
    },
    groupFile: {
        display: 'flex',
        marginBottom: 10
    },
    nameFile: {
        fontSize: 12,
        fontWeight: 500,
        color: '#75A7FB'
    },
    fieldsetCustomDisable: {
        border: '1px solid #CCCCCC',
        borderRadius: 20,
        height: 46,
        marginTop: -7,
        backgroundColor:'#F5F5F5'
    },
    contentInput: {
        width: '100%',
        marginTop: -10
    },
    boxAttachment: {
        float: 'right',
        border: '1px solid #CCCCCC',
        borderRadius: 20,
        marginTop: -12,
        marginRight: -12,
        height: 40,
        width: 108,
        backgroundColor: '#FFF3CF'
    },
    titleChooseFile: {
        textAlign: 'center',
        padding: '10px 0px',
        fontWeight: 400,
        fontSize: 14
    },
    // field require
    boxField: {
        display: 'flex',
        flexDirection: 'row',
        justifyContent: 'space-between'
    },
    titleField: {
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center'
    },
    fieldValue: {
        '& .MuiFormControlLabel-root': {
            marginRight: 0
        },
        '& img': {
            width: 25,
            height: 25
        }
    },
    require: {
        borderRadius: 4,
        color: '#FF6650',
        fontWeight: 500,
        height: 20,
    },

    boxWrap:{
        width:'100%',
        display:'flex',
        flexDirection: 'column'
    },
    boxFileAttach:{
        marginTop: 5, display: 'flex',
        marginLeft: 5,
    },
    iconAttach:{
        width:15,height:15
    },
    txtFileName:{
        marginLeft: 8, color: colors?.blue, fontSize: 14, 
        fontWeight: 400, textDecorationLine: 'underline' ,
        cursor: 'pointer'
    }
}));