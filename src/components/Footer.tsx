import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';

export function Footer() {
  const { t } = useStore();

  return (
    <footer className="bg-[#121011] text-[#E5D8C3] border-t border-[#2F282A]">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-10 py-14">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 pb-10 border-b border-[#2F282A]">
          <div>
            <div className="flex items-center gap-4">
              <span className="h-16 w-16 rounded-full overflow-hidden border border-[#C8A252]/70 bg-[#121011] shrink-0 block">
                <img
                  src="/assets/aistudio/WhatsApp_Image_2026-12-24_at_17.35.35_6c2c4c85.jpeg"
                  alt="DORÉA logo"
                  className="h-full w-full object-cover scale-[1.06]"
                />
              </span>
              <div>
                <p
                  className="text-2xl font-semibold tracking-[0.16em] text-[#FAF7F2]"
                  style={{ fontFamily: '"Playfair Display", Georgia, serif' }}
                >
                  DORÉA
                </p>
                <p className="mt-0.5 text-xs tracking-[0.22em] text-[#C8A252] lowercase">
                  {t.footerAccessoires}
                </p>
              </div>
            </div>
            <p className="mt-4 text-sm text-[#CFC4B2] max-w-xs leading-relaxed">
              {t.footerTagline} — {t.trustCodDesc}
            </p>
          </div>

          <div className="flex flex-col gap-2.5 text-sm">
            <Link to="/shop" className="text-[#E5D8C3] hover:text-[#C8A252] transition-colors w-fit">
              {t.navShop}
            </Link>
            <Link
              to="/shop?category=necklaces"
              className="text-[#E5D8C3] hover:text-[#C8A252] transition-colors w-fit"
            >
              {t.navNecklaces}
            </Link>
            <Link
              to="/shop?category=rings"
              className="text-[#E5D8C3] hover:text-[#C8A252] transition-colors w-fit"
            >
              {t.navRings}
            </Link>
            <Link
              to="/shop?category=gift-boxes"
              className="text-[#E5D8C3] hover:text-[#C8A252] transition-colors w-fit"
            >
              {t.navGiftBoxes}
            </Link>
          </div>

          <div className="flex flex-col gap-2.5 text-sm">
            <Link
              to="/checkout"
              className="text-[#E5D8C3] hover:text-[#C8A252] transition-colors w-fit"
            >
              {t.checkoutTitle}
            </Link>
            <Link
              to="/admin"
              className="text-[#E5D8C3] hover:text-[#C8A252] transition-colors w-fit"
            >
              {t.adminTitle}
            </Link>
            <p className="mt-2 text-xs text-[#A89A87]">{t.trustShippingDesc}</p>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#A89A87]">
          <p>
            © {new Date().getFullYear()} DORÉA {t.footerAccessoires}. {t.footerRights}
          </p>
          <p>Algérie · 58 Wilayas</p>
        </div>
      </div>
    </footer>
  );
}
