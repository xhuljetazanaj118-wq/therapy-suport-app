
import natyreImg from "@/assets/img/natyre.jpg";

const Webimage = () => {
  return (
    <div className="mx-auto w-full max-w-6xl px-6 text-center">
      <div className="relative z-0 mt-8 w-full">
        <div className="relative overflow-hidden rounded-xl border border-orange-200 shadow-2xl">
          <div className="flex flex-none items-center space-x-2 rounded-t-xl bg-white px-4 py-3">
            <div className="h-3 w-3 rounded-full bg-red-500" />
            <div className="h-3 w-3 rounded-full bg-yellow-500" />
            <div className="h-3 w-3 rounded-full bg-green-500" />
          </div>

          <img
            src={natyreImg}
            alt="Pamje relaksuese natyre"
            className="h-auto w-full object-cover"
          />
        </div>
      </div>
    </div>
  );
};

export default Webimage;
