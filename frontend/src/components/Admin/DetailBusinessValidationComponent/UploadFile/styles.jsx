import { makeStyles } from '@material-ui/core/styles';
import FONT_CONST from '@constants/fontSize';

export default makeStyles((theme) => ({
  rootFileUpload: {
    display: 'flex',
    justifyContent: 'flex-start',
    alignItems: 'flex-start',
    marginBottom: 12,
    height: 48,
    borderBottom: '1px dashed #E6E8EC',
    gap: 8,
},
groupName: {
    display: 'flex',
    flexDirection: 'column',
    gap: 2,
},
groupInfo: {
    display: 'flex',
    gap: 6,
},
titleFileName: {
    fontSize: 14,
    lineHeight: '20px',
    color: '#000000',
    fontFamily: 'Noto Sans,sans-serif',
},
name: {
    fontSize: 12,
    lineHeight: '14px',
    color: '#828282',
    fontFamily: 'Noto Sans,sans-serif',
    position: 'relative',
    '&::before': {
        content: '',
        display: 'block',
        position: 'absolute',
        zIndex: 10000,
        fontsize: '1rem',

        borderRadius: '50%',
        width: '4px',
        height: '4px',
        color: '#828282',
    },
},
time: {
    fontSize: 12,
    lineHeight: '14px',
    color: '#828282',
    fontFamily: 'Noto Sans,sans-serif',
},
GroupAction: {
    display: 'flex',
    justifyContent: 'flex-end',
    flex: 1,
    gap: 37,
},
titleDowndload: {
    fontSize: 14,
    lineHeight: '20px',
    color: '#2772FF',
    fontWeight: 500,
    fontFamily: 'Noto Sans,sans-serif',
},
titleDelete: {
    fontSize: 14,
    lineHeight: '20px',
    color: '#EB5757',
    fontWeight: 500,
    fontFamily: 'Noto Sans,sans-serif',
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
    width: 20,
    height: 20,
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
    "& .MuiBox-root":{
        marginBottom:6,
    }
}
}));
