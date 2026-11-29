import Title from './Plugins/Title';
import Separator from './Plugins/Separator';
import File from './Plugins/File';
import Image from './Plugins/Image';
import Text from './Plugins/Text';
import Link from './Plugins/Link';
import Timeline from './Plugins/Timeline';
import Map from './Plugins/Map';
import SubContent from './Plugins/SubContent';
import BarChart from './Plugins/BarChart';
import PdfDisplay from './Plugins/PdfDisplay';
import GoogleDriveFolder from './Plugins/GoogleDriveFolder';
import OpenQuestion from './Plugins/OpenQuestion';
import SelectQuestion from './Plugins/SelectQuestion';
import LargeSelectQuestion from './Plugins/LargeSelectQuestion';
import FileUpload from './Plugins/FileUpload';

export default {
    text: Text,
    title: Title,
    file: File,
    pdf: PdfDisplay,
    image: Image,
    link: Link,
    separator: Separator,
    map: Map,
    subcontent: SubContent,
    timeline: Timeline,
    barChart: BarChart,
    googleDriveFolder: GoogleDriveFolder,
    openQuestion: OpenQuestion,
    selectQuestion: SelectQuestion,
    largeSelectQuestion: LargeSelectQuestion,
    fileUpload: FileUpload
}