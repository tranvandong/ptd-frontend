import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
dayjs.extend(relativeTime);
dayjs.locale("vi");

export const formatDate = (date: Date) => {
  return dayjs(date).format("DD/MM/YYYY");
};

export const formatDateTime = (date: Date) => {
  return dayjs(date).format("DD/MM/YYYY HH:mm");
};

export default dayjs;