import { makeStyles } from '@material-ui/core/styles';
import { colors } from '@constants/colors';

const text = {
    fontFamily: 'Roboto',
    fontWeight: '400',
    fontSize: 12,
    lineHeight: '14px',
};

export default makeStyles((theme) => ({
    rootItemFile:{
        display:'flex',
        flexWrap:'wrap',
        gap:16,
    },
    rootFileUpload: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        width:'100%',
        padding: '24px 20px',
        background: '#F6F6F6',
        borderRadius: 12,
    },
    groupName: {
        display: 'flex',
        flexDirection: 'column',
        gap: 2,
        marginLeft: 15
    },
    groupInfo: {
        display: 'flex',
        gap: 18,
    },
    titleFileName: {
        fontSize: 16,
        lineHeight: '150%',
        color: '#1C2D44',
        fontWeight:600,
    },
    name: {
        fontSize: 12,
        lineHeight: '14px',
        color: ' #343434',
        fontFamily: 'Roboto',
        position: 'relative',
        '&::before': {
            content: '""',
            display: 'block',
            position: 'absolute',
            zIndex: 10,
            fontsize: '1rem',

            borderRadius: '50%',
            width: '4px',
            height: '4px',
            background: '#7E7E7E',
            top:'50%',
            /* left: revert; */
            transform: 'translate(-50%, -50%)',
            right: '-12px'

        },
    },
    time: {
        fontSize: 14,
        lineHeight: '150%',
        color: '#64768B',
        fontWeight: 400
    },
    GroupAction: {
        display: 'flex',
        justifyContent: 'flex-end',
        flex: 1,
        gap: 16,
    },
    titleDowndload: {
        fontSize: 14,
        lineHeight: '20px',
        color: '#343434',
        fontWeight: 500,
        fontFamily: 'Roboto',
        background: '#007FFF',
        borderRadius: 8,
        width: 100,
        height: 36,
        display: 'flex',
        justifyContent: 'center',
        alignItems:'center',
    },
    titleDelete: {
        fontSize: 14,
        lineHeight: '20px',
        color: '#711500',
        fontWeight: 500,
        fontFamily: 'Roboto',
        background: '#F9D4CC',
        borderRadius: 8,
        width: 79,
        height: 36,
        display: 'flex',
        justifyContent: 'center',
        alignItems:'center',
    },
    uploadFileImage: {
        height: 24,
        width: 24,
    },
    textFile: {
        color: 'rgb(74, 144, 226) !important',
        textDecoration: 'underline',
        cursor: 'pointer',
    },
    listFileModal: {
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
        width: '100%',
    },
    textFileModal: {
        color: '#4A90E2',
    },
    iconFile: {
        width: 47,
        height: 47,
    },
    list: {
        display: 'flex ',
        justifyContent: 'space-between',
        width: '100%',
    },
    groupList:{
        display:'flex',
        alignItems:'center',
        gap:4
    },
    gridSelect:{
        '& .MuiBox-root':{
            marginBottom:6,
        }
    },
    divUpload:{
        display:'flex',
        gap:16,
        alignItems:'center',
        marginBottom:16,
    },
    warningText:{
        fontStyle: 'italic',
        fontSize: '14px',
        lineHeight: '20px',
        color: '#BDBDBD',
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
    nameFileError: {
        fontSize: 12,
        fontWeight: 500,
        color: '#ee0808'
    },
    iconClose: {
        marginLeft: 20
    },
    titleFileNameError:{
        fontSize: 14,
        lineHeight: '20px',
        color: '#FF0000',
        fontFamily: 'Roboto',
    },
    textErr:{
        fontSize: 12,
        lineHeight: '20px',
        color: '#FF0000',
        fontFamily: 'Roboto',
        marginTop:8,
    },
    rootError:{
        display:'flex',
        flexDirection:'column',
        width:'100%',
        padding: 16,
        background: '#FFFFFF',
        boxShadow: '0px -0.7px 0.45px rgba(17, 41, 63, 0.14), 0px 0.8px 2.5px rgba(17, 41, 63, 0.32)',
        borderRadius: 10,

    },
    rootFileUploadError:{
        display: 'flex',
        justifyContent: 'flex-start',
        alignItems: 'flex-start',
        height: 48,
        gap:8,
    },
    textErrorForm: {
        fontStyle: 'italic',
        color: colors.pink,
        fontSize: 14,
        marginTop: 4,
    },
    buttonUpload:{
        background: '#D8D8D8',
        borderRadius: '8px',
        width: '96px',
        height: '36px',

        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',

        fontSize: 14,
        lineHeight: '20px',
        fontWeight: 500,
        color: '#343434',
        fontFamily: 'Roboto',
        padding:'8px 16px',
        '&:hover':{
            background: '#D8D8D8',
        }
    },
    titleListFile:{
        fontFamily: 'Roboto',
        fontWeight: 700,
        fontSize: 14,
        lineHeight:'20px',
        color:'#343434',
        textTransform:'uppercase'
    },
    requestType:{
        ...text,
        color: '#7E7E7E'
    },
    requestName:{
        ...text,
        color: '#343434',
        cursor: 'pointer'
    },
    titleBoxFile:{
        fontFamily: 'Roboto',
        fontWeight: 700,
        fontSize: 14,
        lineHeight:'20px',
        color:'#343434',
        textTransform:'uppercase'
    },
    notFoundFileContainer: {
      borderRadius: 12,
      background: '#F6F6F6',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      flexDirection: 'column',
      gap: 8,
      width: '100%',
      padding: '24px 0'
    },
    notFoundFileText: {
      fontSize: 18,
      lineHeight: '150%',
      color: colors.systemBlack,
      fontWeight: 400,
      opacity: 0.4,
    }
}));
