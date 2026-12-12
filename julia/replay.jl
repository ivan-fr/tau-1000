# Independent replay using a fixed denominator for the thirteen-slot window.
# All numerical inputs below have at most 18 fractional decimal digits.
using Test

const B = big(1000)
const SCALE = B^6
const W = [Int(powermod(k < 0 ? invmod(1000,1003) : 1000, abs(k), 1003)) for k=-6:6]

function encode(n::BigInt)
    n == 0 && return ("000E+0", "0E+0", 0)
    sign = n < 0 ? "-" : ""
    v = abs(n)
    blocks = String[]
    check = 0
    for k in 6:-1:-6
        c, v = divrem(v, B^(6+k))
        @assert 0 <= c < B
        if c > 0
            push!(blocks, string(lpad(string(c),3,'0'),"E", k>=0 ? "+" : "",3*k))
            check = mod(check + Int(c)*W[k+7], 1003)
        end
    end
    # Construct engineering notation directly from the scaled decimal digits.
    s = string(abs(n))
    k = fld(length(s)-19,3)
    head = length(s)-18-3*k
    tail = rstrip(s[head+1:end], '0')
    mantissa = s[1:head] * (isempty(tail) ? "" : "." * tail)
    return (sign * join(blocks," "), string(sign,mantissa,"E",k>=0 ? "+" : "",3*k), check)
end

# Test actual substitutions and exchanges, without using the gcd criterion.
function covers(m, span)
    gcd(1000,m) == 1 || return false
    # A shift multiplies every residue by a unit. Normalize the low weight to 1.
    weights = [powermod(1000,i,m) for i in 0:span]
    for i in eachindex(weights)
        length(Set(mod(a*weights[i],m) for a=0:999)) == 1000 || return false
        for j=1:i-1, diff=1:999
            mod(diff*(weights[i]-weights[j]),m) != 0 || return false
        end
    end
    return true
end

function replay()
    @test encode(8*SCALE)[1] == "008E+0"
    @test encode(-12*SCALE)[1] == "-012E+0"
    @test encode(big(0))[1] == "000E+0"
    @test W[7] == 1
    @test W[6] == 334
    @test !covers(1001,12)
    @test covers(1003,12)
    @test !covers(1003,16)
    @test !covers(1009,84)
    @test encode(big(12008405)*10^12) == ("012E+0 008E-3 405E-6","12.008405E+0",723)
    @test_throws AssertionError encode(B^13)
    println("indexed,engineering,check")
    for k=-6:6, c=1:999
        println(join(encode(c*B^(k+6)),","))
    end
    for x in (0,45280912,42750//10^6,12008405//10^6,315//10^9,
              -1000000001//10^6,1234567//10^8,10428075//100,
              12874157268525//10^10,3155692608//100,24*big(10)^11,875*big(10)^16)
        println(join(encode(BigInt(x*SCALE)),","))
    end
    for span in (12,15,16,83)
        m = first(m for m=2:1009 if covers(m,span))
        println("minimum,",span,",",m)
    end
end
replay()
