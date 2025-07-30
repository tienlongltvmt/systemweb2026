import { makeStyles } from '@material-ui/core/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
  containerBox: {
    width: '100%',
    "& .MuiTableHead-root":{
      '& .MuiTableCell-root': {
        textAlgin: 'left !important',
        '&:nth-of-type(1)': {
            width: '50px',
        },
        '&:last-child': {
          width: '400px',
      },
    },
    }
  },
  stepPlus: {
    display: 'flex',
  },
  divIcon: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: '12px',
    marginLeft: 10,
  },
  boxIcon: {
    '& .MuiButtonBase-root': {
      width: 24,
      height: 24,
    },
    borderRadius: '50%',
    background: '#C4C4C4',
  },
  searchDiv:{
    display:'flex',
    alignItems:'center',
    justifyContent:'flex-end',
    width:"100%",
    gap: 16,
    paddingBottom: 16,
    "& .MuiBox-root":{
      display:'flex',
      alignItems:'center',
      justifyContent:'flex-end',
    },
    "& .MuiFormControl-root":{
      maxWidth:260,
    }
}
}));
