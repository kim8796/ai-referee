interface Role {
  _id: string;
  name: string;
  description: string;
  icon?: string;
}

interface Props {
  roles: Role[];
  selected: string;
  onSelect: (id: string) => void;
  disabledId?: string;
}

export default function RoleSelector({ roles, selected, onSelect, disabledId }: Props) {
  return (
    <div className="space-y-3">
      {roles.map((role) => {
        const isDisabled = disabledId === role._id;
        const isSelected = selected === role._id;
        return (
          <button
            key={role._id}
            onClick={() => !isDisabled && onSelect(role._id)}
            disabled={isDisabled}
            className={`w-full text-left p-4 rounded-xl border transition-all ${
              isSelected
                ? 'border-indigo-500 bg-indigo-900/30'
                : isDisabled
                ? 'border-gray-800 bg-gray-900/30 opacity-40 cursor-not-allowed'
                : 'border-gray-700 bg-gray-900 hover:border-gray-500'
            }`}
          >
            <div className="flex items-center gap-3">
              <span className="text-2xl">{role.icon}</span>
              <div>
                <p className="font-medium text-sm">{role.name}</p>
                <p className="text-gray-400 text-xs mt-0.5">{role.description}</p>
              </div>
              {isSelected && <span className="ml-auto text-indigo-400">✓</span>}
            </div>
          </button>
        );
      })}
    </div>
  );
}
