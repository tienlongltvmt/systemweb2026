import { makeStyles } from '@material-ui/core/styles';

export default makeStyles((theme) => ({
    textDefault: {
        color: '#000',
      },
    root:{
      backgroundColor: '#FFFFFF',
      height: 35,
      borderRadius: '10px',
      display: 'flex',
      justifyContent: 'space-between',
      width: '100%',
      alignsItem: 'center',
      '& .MuiPagination-root':{
        marginBottom:0,
      },
      '& .MuiOutlinedInput-notchedOutline':{
        border: "1px solid #D8D8D8",
        borderRadius: 10
      },
      '& nav': {
        overflowX: 'hidden'
      }
    },
    rootPagination: {
        '& .MuiPaginationItem-previousNext':{
          border: 'none !important',
          outline:'none !important',
        },
        "& .MuiButtonBase-root":{
          fontSize: 8,
          minWidth: 0,
          height: 15,
          background: "#FFFFFF",
          border: "1px solid #DBE0E3",
          borderRadius: 10,
          color: "#7E7E7E",
        },
        '& .Mui-selected': {
          color: '#FFFFFF',
          backgroundColor: ' #7E7E7E   !important',
          border: 'none !important',
          outline:'none !important',
          borderRadius: '10px',
        },
        "& .MuiSvgIcon-root":{
          fontSize:'1.5rem'
        }
       
    },
}));